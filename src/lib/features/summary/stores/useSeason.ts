import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import {
  type Tagged,
  useTaggedQuery,
} from '$lib/features/query/useTaggedQuery.ts';
import type { TraktRatingSummary } from '$lib/requests/models/MediaRating.ts';
import type { Season } from '$lib/requests/models/Season.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { showProgressQuery } from '$lib/requests/queries/shows/showProgressQuery.ts';
import { showSeasonEpisodesQuery } from '$lib/requests/queries/shows/showSeasonEpisodesQuery.ts';
import { showSeasonsQuery } from '$lib/requests/queries/shows/showSeasonsQuery.ts';
import { showSeasonStatsQuery } from '$lib/requests/queries/shows/showSeasonStatsQuery.ts';
import { showSeasonSummaryQuery } from '$lib/requests/queries/shows/showSeasonSummaryQuery.ts';
import { showSummaryQuery } from '$lib/requests/queries/shows/showSummaryQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { combineLatest, type Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { DEFAULT_SEASONS_SORT } from '../_internal/DEFAULT_SEASONS_SORT.ts';
import { sortSeasons } from '../_internal/sortSeasons.ts';
import { type Neighbours, toNeighbours } from '../_internal/toNeighbours.ts';
import { toCommentsStatus } from './_internal/toCommentsStatus.ts';
import { toSeasonProgressStatus } from './_internal/toSeasonProgressStatus.ts';
import { useTitleLists } from './_internal/useTitleLists.ts';
import { useTitlePeople } from './useTitlePeople.ts';

export type SeasonParams = {
  slug: string;
  season: number;
};

type SeasonRatings = { trakt: TraktRatingSummary };

const toRatings = (season: Season | Nil): SeasonRatings | undefined => {
  if (!season) return undefined;
  if (season.rating == null || season.votes == null) return undefined;

  return { trakt: { rating: season.rating, votes: season.votes } };
};

// Links wait for the seasons to be read for the current show, so none is built from the list the previous show left.
const toSeasonNeighbours = (
  { slug, season }: SeasonParams,
  { read, result }: Tagged<SeasonParams, ReadonlyArray<Season>>,
): Neighbours => {
  if (read.slug !== slug || !result.data) return {};

  return toNeighbours({ slug, seasons: result.data, season });
};

export function useSeason(params$: Observable<SeasonParams>) {
  const address$ = params$.pipe(
    map((params): TitleAddress => ({ type: 'season', ...params })),
  );
  const season = useQuery(
    params$.pipe(map((params) => showSeasonSummaryQuery(params))),
  );
  const show = useQuery(
    params$.pipe(map(({ slug }) => showSummaryQuery({ slug }))),
  );
  const stats = useQuery(
    params$.pipe(map((params) => showSeasonStatsQuery(params))),
  );
  const progress = useQuery(
    params$.pipe(map(({ slug }) => showProgressQuery({ slug }))),
  );
  const episodes = useQuery(
    params$.pipe(map((params) => showSeasonEpisodesQuery(params))),
  );
  const seasons = useTaggedQuery(
    params$,
    ({ slug }) => showSeasonsQuery({ slug }),
  );

  return {
    season: season.pipe(map(($season) => $season.data)),
    show: show.pipe(map(($show) => $show.data)),
    ratings: season.pipe(map(($season) => toRatings($season.data))),
    stats: stats.pipe(map(($stats) => $stats.data)),
    commentsStatus: stats.pipe(map(toCommentsStatus)),
    episodesStatus: episodes.pipe(
      map((result) => toSectionStatus({ result, isEmpty })),
    ),
    episodeCount: episodes.pipe(map(($episodes) => $episodes.data?.length)),
    progressStatus: combineLatest([params$, progress]).pipe(
      map(([{ season }, result]) => toSeasonProgressStatus(season, result)),
    ),
    seasons: seasons.pipe(
      map(({ result }) =>
        sortSeasons({
          items: result.data ?? [],
          sort: DEFAULT_SEASONS_SORT,
        })
      ),
    ),
    neighbours: combineLatest([params$, seasons]).pipe(
      map(([params, $seasons]) => toSeasonNeighbours(params, $seasons)),
    ),
    ...useTitlePeople(address$),
    ...useTitleLists(address$),
  };
}
