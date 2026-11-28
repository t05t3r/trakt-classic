import { useQuery } from '$lib/features/query/useQuery.ts';
import type { EpisodeEntry } from '$lib/requests/models/EpisodeEntry.ts';
import type {
  EpisodeProgress,
  SeasonProgress,
} from '$lib/requests/models/ShowProgressDetail.ts';
import type { ShowEntry } from '$lib/requests/models/ShowEntry.ts';
import { showProgressQuery } from '$lib/requests/queries/shows/showProgressQuery.ts';
import { showSeasonEpisodesQuery } from '$lib/requests/queries/shows/showSeasonEpisodesQuery.ts';
import { indexByNumber } from '$lib/utils/media/indexByNumber.ts';
import { combineLatest, type Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export type EpisodeSquare = {
  number: number;
  // `announced`: the season lists it but it has not aired; `next`: the show's next episode to watch.
  state: 'watched' | 'unwatched' | 'next' | 'announced';
  // Undefined while the season's episodes load, or when they do not list it.
  episode: EpisodeEntry | undefined;
  // The episode's last watch, null while it is unwatched.
  watchedAt: Date | null;
};

type EpisodeSquaresInput = {
  season: SeasonProgress;
  entries: ReadonlyArray<EpisodeEntry> | undefined;
  next: EpisodeEntry | Nil;
};

// The progress lists only aired episodes; the season's other episodes are announced.
function toEpisodeSquares(
  { season, entries, next }: EpisodeSquaresInput,
): ReadonlyArray<EpisodeSquare> {
  const entryByNumber = indexByNumber(entries ?? []);
  const aired = new Set(season.episodes.map(({ number }) => number));
  const isNext = (number: number) =>
    next?.season === season.number && next.number === number;
  const toState = (
    { number, completed }: EpisodeProgress,
  ): EpisodeSquare['state'] => {
    if (completed) return 'watched';
    return isNext(number) ? 'next' : 'unwatched';
  };

  const announced = (entries ?? [])
    .filter(({ number }) => !aired.has(number))
    .map((episode): EpisodeSquare => ({
      number: episode.number,
      state: 'announced',
      episode,
      watchedAt: null,
    }));

  return [
    ...season.episodes.map((progress): EpisodeSquare => ({
      number: progress.number,
      state: toState(progress),
      episode: entryByNumber.get(progress.number),
      watchedAt: progress.lastWatchedAt,
    })),
    ...announced,
  ];
}

// A hidden season's progress comes from the caller, since the show's own read leaves it out.
export function useEpisodeSquares(
  show$: Observable<ShowEntry>,
  season$: Observable<SeasonProgress>,
): Observable<ReadonlyArray<EpisodeSquare>> {
  const progress = useQuery(
    show$.pipe(map(({ slug }) => showProgressQuery({ slug }))),
  );
  const entries = useQuery(
    combineLatest([show$, season$]).pipe(
      map(([{ slug }, { number }]) =>
        showSeasonEpisodesQuery({ slug, season: number })
      ),
    ),
  );

  return combineLatest([season$, progress, entries]).pipe(
    map(([season, progressResult, entriesResult]) =>
      toEpisodeSquares({
        season,
        entries: entriesResult.data,
        next: progressResult.data?.nextEpisode,
      })
    ),
  );
}
