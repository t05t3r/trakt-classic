import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import type { TitleEntry } from '$lib/requests/models/TitleEntry.ts';
import { episodeSummaryQuery } from '$lib/requests/queries/episode/episodeSummaryQuery.ts';
import { movieListsQuery } from '$lib/requests/queries/movies/movieListsQuery.ts';
import { movieSummaryQuery } from '$lib/requests/queries/movies/movieSummaryQuery.ts';
import { showProgressQuery } from '$lib/requests/queries/shows/showProgressQuery.ts';
import { showSeasonsQuery } from '$lib/requests/queries/shows/showSeasonsQuery.ts';
import { showSeasonSummaryQuery } from '$lib/requests/queries/shows/showSeasonSummaryQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import type { ProgressCount } from '$lib/utils/media/isProgressComplete.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  combineLatest,
  filter,
  map,
  type Observable,
  of,
  switchMap,
} from 'rxjs';
import { type AddressOf, ofAddressType } from './_internal/ofAddressType.ts';
import { toCollection } from './_internal/toCollection.ts';
import { toCommentsStatus } from './_internal/toCommentsStatus.ts';
import {
  type SeasonPoster,
  toSeasonPoster,
} from './_internal/toSeasonPoster.ts';
import { toSeasonProgressStatus } from './_internal/toSeasonProgressStatus.ts';
import { toShowProgressStatus } from './_internal/toShowProgressStatus.ts';
import { useReadFor } from './_internal/useReadFor.ts';
import { useTitleStats } from './_internal/useTitleStats.ts';

type TitleType = TitleAddress['type'];

type AddressedOf<T extends TitleType> =
  & Extract<TitleEntry, { type: T }>
  & { address: AddressOf<T> };

type Addressed = { [T in TitleType]: AddressedOf<T> }[TitleType];

// A title, with what its head takes from reads that may land after it.
export type Title =
  | (AddressedOf<'movie'> & { collection: MediaListSummary | undefined })
  | AddressedOf<'show'>
  | AddressedOf<'season'>
  | (AddressedOf<'episode'> & { seasonPoster: SeasonPoster });

// Either stream replays its latest title and completes only as its component goes, as `fromRune`'s does.
type UseTitleParams =
  | { address$: Observable<TitleAddress> }
  | { entry$: Observable<TitleEntry> };

function toAddressed(title: TitleEntry): Addressed {
  switch (title.type) {
    case 'movie':
      return { ...title, address: { type: 'movie', slug: title.entry.slug } };
    case 'show':
      return { ...title, address: { type: 'show', slug: title.entry.slug } };
    case 'season': {
      const { show, season } = title.entry;
      return {
        ...title,
        address: { type: 'season', slug: show.slug, season: season.number },
      };
    }
    case 'episode': {
      const { show, episode: { season, number } } = title.entry;
      return {
        ...title,
        address: { type: 'episode', slug: show.slug, season, episode: number },
      };
    }
  }
}

type ShowParams = { slug: string };

const toShowParams = ({ slug }: TitleAddress): ShowParams => ({ slug });

// The show a show's, a season's or an episode's address names.
const showsOf = (address$: Observable<TitleAddress>): Observable<ShowParams> =>
  address$.pipe(filter(({ type }) => type !== 'movie'), map(toShowParams));

function useAddressed(
  address$: Observable<TitleAddress>,
): Observable<Addressed | undefined> {
  const movieFor = useReadFor(
    ofAddressType(address$, 'movie'),
    movieSummaryQuery,
  );
  const showFor = useReadFor(showsOf(address$), showSummaryQuery);
  const seasonFor = useReadFor(
    ofAddressType(address$, 'season'),
    showSeasonSummaryQuery,
  );
  const episodeFor = useReadFor(
    ofAddressType(address$, 'episode'),
    episodeSummaryQuery,
  );

  return address$.pipe(
    switchMap((address): Observable<Addressed | undefined> => {
      const { type } = address;
      const show$ = showFor(toShowParams(address)).pipe(
        map((read) => read?.data),
      );

      switch (type) {
        case 'movie':
          return movieFor(address).pipe(
            map((read) => read?.data && { type, address, entry: read.data }),
          );
        case 'show':
          return show$.pipe(
            map((show) => show && { type, address, entry: show }),
          );
        case 'season':
          return combineLatest([seasonFor(address), show$]).pipe(
            map(([read, show]) =>
              read?.data && show &&
              { type, address, entry: { season: read.data, show } }
            ),
          );
        case 'episode':
          return combineLatest([episodeFor(address), show$]).pipe(
            map(([read, show]) =>
              read?.data && show &&
              { type, address, entry: { episode: read.data, show } }
            ),
          );
      }
    }),
  );
}

type TitleStreams = {
  address$: Observable<TitleAddress>;
  addressed$: Observable<Addressed | undefined>;
};

function useTitleStreams(params: UseTitleParams): TitleStreams {
  if ('address$' in params) {
    const { address$ } = params;
    return { address$, addressed$: useAddressed(address$) };
  }

  const addressed$ = params.entry$.pipe(map(toAddressed), multicast());
  return {
    address$: addressed$.pipe(map(({ address }) => address)),
    addressed$,
  };
}

export function useTitle(params: UseTitleParams): {
  // Undefined while its entry loads, and never one address with another's entry.
  title: Observable<Title | undefined>;
  // How many comments the title has in every language, empty at none.
  commentsStatus: Observable<SectionStatus<number>>;
  // A show's or a season's progress; undefined for a title that has none.
  progressStatus: Observable<SectionStatus<ProgressCount> | undefined>;
} {
  const { address$, addressed$ } = useTitleStreams(params);

  const officialListsFor = useReadFor(
    ofAddressType(address$, 'movie'),
    ({ slug }) => movieListsQuery({ slug, type: 'official' }),
  );
  const seasonsFor = useReadFor(showsOf(address$), showSeasonsQuery);
  const stats = useTitleStats(address$);
  const progressFor = useReadFor(showsOf(address$), showProgressQuery);

  return {
    title: addressed$.pipe(
      switchMap((title): Observable<Title | undefined> => {
        switch (title?.type) {
          case 'movie':
            return officialListsFor(title.address).pipe(
              map((lists) => ({
                ...title,
                collection: toCollection(lists?.data?.entries),
              })),
            );
          case 'episode':
            return seasonsFor(toShowParams(title.address)).pipe(
              map((seasons) => ({
                ...title,
                seasonPoster: toSeasonPoster({
                  season: title.address.season,
                  show: title.entry.show,
                  seasons,
                }),
              })),
            );
          default:
            return of(title);
        }
      }),
    ),
    commentsStatus: stats.pipe(map(toCommentsStatus)),
    progressStatus: address$.pipe(
      switchMap(
        (address): Observable<SectionStatus<ProgressCount> | undefined> => {
          switch (address.type) {
            case 'show':
              return progressFor(toShowParams(address)).pipe(
                map(toShowProgressStatus),
              );
            case 'season':
              return progressFor(toShowParams(address)).pipe(
                map((read) => toSeasonProgressStatus(address.season, read)),
              );
            default:
              return of(undefined);
          }
        },
      ),
    ),
  };
}
