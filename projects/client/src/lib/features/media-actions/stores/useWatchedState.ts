import type { WatchedMovie } from '$lib/features/auth/queries/currentUserWatchedMoviesQuery.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type {
  ExtendedMediaStoreProps,
  SeasonMedia,
} from '$lib/models/MediaStoreProps.ts';
import { getLatestDate } from '$lib/utils/date/getLatestDate.ts';
import { countWatchedEpisodes } from '$lib/utils/media/countWatchedEpisodes.ts';
import { SPECIALS } from '$lib/utils/media/SPECIALS.ts';
import { sum } from '$lib/utils/number/sum.ts';
import {
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  type Observable,
  of,
  scan,
  shareReplay,
} from 'rxjs';
import {
  type PendingOverrideKey,
  pendingOverrides,
} from '../_internal/pendingOverrides.ts';
import { findWatchedEpisode } from '../findWatchedEpisode.ts';
import {
  isWatchedInHistory,
  type WatchedInHistoryTarget,
} from '../isWatchedInHistory.ts';
import { toTargetKey } from '../toTargetKey.ts';

type WatchedState = boolean | undefined;

type PlayHistory = Pick<WatchedMovie, 'plays' | 'watchedAt'>;

type TargetReads = {
  targets: ReadonlyArray<WatchedInHistoryTarget>;
  readEntries: (
    $history: UserHistory,
  ) => ReadonlyArray<PlayHistory | undefined>;
  countEpisodes: ($history: UserHistory) => number | undefined;
};

function combineStates(states: ReadonlyArray<WatchedState>): WatchedState {
  if (states.includes(false)) return false;
  if (states.includes(undefined)) return undefined;

  return true;
}

// `undefined` unless every Target has a write pending.
function toPendingWatched(values: ReadonlyArray<WatchedState>): WatchedState {
  if (values.includes(undefined)) return undefined;

  return values.every(Boolean);
}

// A refetch reads not known; holding the last known state keeps the icon from blinking.
function holdKnown(state: Observable<WatchedState>) {
  return state.pipe(
    scan<WatchedState, WatchedState>((last, next) => next ?? last, undefined),
    distinctUntilChanged(),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
}

function toSeasonHistory(
  episodes: ReadonlyArray<PlayHistory>,
): PlayHistory | undefined {
  const watchedAt = getLatestDate(episodes.map((episode) => episode.watchedAt));
  if (!watchedAt) return undefined;

  return { plays: sum(episodes.map(({ plays }) => plays)), watchedAt };
}

function countShowPlays($history: UserHistory, showId: number): number {
  const episodes = $history.shows.get(showId)?.episodes ?? [];
  return sum(episodes.map(({ plays }) => plays));
}

function toShowHistory(
  $history: UserHistory,
  showId: number,
): PlayHistory | undefined {
  const show = $history.shows.get(showId);
  if (!show) return undefined;

  return { plays: countShowPlays($history, showId), watchedAt: show.watchedAt };
}

const noEpisodeCount = () => undefined;

type TargetReadsParams = {
  props: ExtendedMediaStoreProps;
  seasons: ReadonlyArray<SeasonMedia>;
  hasSpecials: boolean;
};

// Specials stay out, as the aired counts these meet leave them out; season 0 has no such count.
function toTargetReads(
  { props, seasons, hasSpecials }: TargetReadsParams,
): TargetReads {
  switch (props.type) {
    case 'movie': {
      const ids = [props.media].flat().map(({ id }) => id);
      return {
        targets: ids.map((id) => ({ type: 'movie', id })),
        readEntries: ($history) => ids.map((id) => $history.movies.get(id)),
        countEpisodes: noEpisodeCount,
      };
    }
    case 'episode': {
      const { show } = props;
      const ids = [props.media].flat().map(({ id }) => id);
      return {
        targets: ids.map((id) => ({ type: 'episode', id, show })),
        readEntries: ($history) =>
          ids.map((episodeId) =>
            findWatchedEpisode({
              history: $history,
              showId: show.id,
              episodeId,
            })
          ),
        countEpisodes: noEpisodeCount,
      };
    }
    case 'show': {
      const shows = [props.media].flat();
      return {
        targets: shows.map(({ id, episode }) => ({
          type: 'show',
          id,
          episode,
        })),
        readEntries: ($history) =>
          shows.map(({ id }) => toShowHistory($history, id)),
        countEpisodes: ($history) =>
          sum(shows.map(({ id }) => {
            const watched = $history.shows.get(id);
            return watched ? countWatchedEpisodes(watched.playsPerSeason) : 0;
          })),
      };
    }
    case 'season': {
      const { show } = props;
      return {
        targets: seasons.map(({ number, episodes }) => ({
          type: 'season',
          number,
          episodes,
          show,
        })),
        readEntries: ($history) => {
          const watched = $history.shows.get(show.id)?.episodes ?? [];
          return seasons.map(({ number }) =>
            toSeasonHistory(watched.filter(({ season }) => season === number))
          );
        },
        countEpisodes: ($history) => {
          if (hasSpecials) return undefined;

          const watched = $history.shows.get(show.id)?.playsPerSeason;
          return sum(seasons.map(({ number }) => watched?.get(number) ?? 0));
        },
      };
    }
  }
}

export function useWatchedState(props: ExtendedMediaStoreProps) {
  const media: ReadonlyArray<{ id: number }> = [props.media].flat();
  const keys: ReadonlyArray<PendingOverrideKey> = media.map(({ id }) => ({
    action: 'watched',
    targetKey: toTargetKey(props.type, id),
  }));
  const seasons = props.type === 'season' ? [props.media].flat() : [];
  const hasSpecials = seasons.some(({ number }) => number === SPECIALS);
  const { targets, readEntries, countEpisodes } = toTargetReads({
    props,
    seasons,
    hasSpecials,
  });
  const isEmpty = media.length === 0;

  const { history } = useUser();
  const overrides = pendingOverrides.valuesOf$('watched').pipe(
    map((valueOf) => keys.map(({ targetKey }) => valueOf(targetKey))),
  );

  const readTargets = ($history: UserHistory) =>
    targets.map((target) => isWatchedInHistory({ target, history: $history }));
  // Whether the history alone reads every Target watched, whatever is pending.
  const isWatchedIn = ($history: UserHistory) =>
    !isEmpty && readTargets($history).every(Boolean);

  const watchedState: Observable<WatchedState> = isEmpty
    ? of(false)
    : combineLatest([history, overrides]).pipe(
      map(([$history, $overrides]) => {
        const snapshot = $history ? readTargets($history) : [];

        return combineStates(
          $overrides.map((override, index) => override ?? snapshot.at(index)),
        );
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
  const isWatched = holdKnown(watchedState);
  // Reads false while the history refetches or after a failed refetch; a pending write's override reads known.
  const isWatchedKnown = watchedState.pipe(
    map((state) => state !== undefined),
    distinctUntilChanged(),
  );
  // The value a pending write leaves, whatever the history reads.
  const pendingWatched: Observable<WatchedState> = isEmpty
    ? of(undefined)
    : overrides.pipe(map(toPendingWatched), distinctUntilChanged());
  const isUpdating = pendingOverrides.isInFlight$(keys);

  const countPlays = ($history: UserHistory) =>
    sum(readEntries($history).map((entry) => entry?.plays ?? 0));
  const knownHistory = history.pipe(
    filter(($history) => $history !== null),
  );
  const plays = knownHistory.pipe(map(countPlays));
  const lastWatchedAt = knownHistory.pipe(
    map(($history) =>
      getLatestDate(readEntries($history).map((entry) => entry?.watchedAt))
    ),
  );
  const watchedEpisodes = knownHistory.pipe(map(countEpisodes));

  // A refetch reads not known, so a no-Play read before the Target's own write never blocks it after.
  const readKnownPlay = (count: ($history: UserHistory) => number) =>
    history.pipe(
      map(($history) => $history === null ? undefined : count($history) > 0),
    );
  // The history lags the Target's own write, so its pending value wins.
  const readHasPlay = ({ count, afterRemove }: {
    count: ($history: UserHistory) => number;
    afterRemove: Observable<WatchedState>;
  }) =>
    combineLatest([readKnownPlay(count), afterRemove, pendingWatched]).pipe(
      map(([$known, $afterRemove, $pending]) => {
        if ($pending === true) return true;
        if ($pending === false) return $afterRemove;

        return $known;
      }),
      distinctUntilChanged(),
    );
  // A remove takes every Play of its own Targets and none of their show's others.
  const hasPlay = readHasPlay({ count: countPlays, afterRemove: of(false) });
  const hasPlayHeld = holdKnown(hasPlay);
  // An episode or season reads its show's; a movie or show is its own.
  const hasShowPlay = props.type === 'episode' || props.type === 'season'
    ? readHasPlay({
      count: ($history) => countShowPlays($history, props.show.id),
      afterRemove: readKnownPlay(($history) =>
        countShowPlays($history, props.show.id) - countPlays($history)
      ),
    })
    : hasPlay;

  return {
    isWatched,
    isWatchedKnown,
    pendingWatched,
    plays,
    lastWatchedAt,
    watchedEpisodes,
    hasPlay,
    hasPlayHeld,
    hasShowPlay,
    isUpdating,
    countPlays,
    isWatchedIn,
    keys,
    seasons,
    hasSpecials,
  };
}
