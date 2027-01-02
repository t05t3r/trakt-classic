import type { DroppedProgressEntry } from '#lib/requests/models/ProgressEntry.ts';
import { map } from 'rxjs';
import { toSectionStatus } from '#lib/features/query/toSectionStatus.ts';
import { useQuery } from '#lib/features/query/useQuery.ts';
import {
  useSnapshot,
  useSnapshotStatus,
} from '#lib/features/query/useSnapshot.ts';
import { getOrCreateContext } from '#lib/utils/store/getOrCreateContext.ts';
import { currentUserDroppedQuery } from '../queries/currentUserDroppedQuery.ts';
import { currentUserFavoritesQuery } from '../queries/currentUserFavoritesQuery.ts';
import { currentUserRatingsQuery } from '../queries/currentUserRatingsQuery.ts';
import { currentUserSettingsQuery } from '../queries/currentUserSettingsQuery.ts';
import {
  currentUserWatchlistQuery,
  type WatchlistedTarget,
} from '../queries/currentUserWatchlistQuery.ts';
import { useCurrentUserHistory } from './useCurrentUserHistory.ts';

const USE_USER_CONTEXT_KEY = Symbol('use-user');

type UseUserInstance = ReturnType<typeof createUseUserInstance>;

type ListedDates = ReadonlyMap<number, Date>;
type UserWatchlist = {
  movies: ListedDates;
  shows: ListedDates;
  seasons: ListedDates;
  episodes: ListedDates;
};
export type UserDropped = Readonly<{ shows: ListedDates }>;

function toDroppedSnapshot(
  entries: ReadonlyArray<DroppedProgressEntry>,
): UserDropped {
  return {
    shows: new Map(entries.map((entry) => [entry.show.id, entry.hiddenAt])),
  };
}

function toWatchlistSnapshot(
  entries: ReadonlyArray<WatchlistedTarget>,
): UserWatchlist {
  const datesOf = (type: WatchlistedTarget['type']) =>
    new Map(
      entries
        .filter((entry) => entry.type === type)
        .map(({ id, listedAt }) => [id, listedAt]),
    );

  return {
    movies: datesOf('movie'),
    shows: datesOf('show'),
    seasons: datesOf('season'),
    episodes: datesOf('episode'),
  };
}

// No anonymous branch: it runs only under a Session, and its readers render while it loads.
// `user` keeps the whole query result: callers need its pending state, its error and `.refetch()`.
function createUseUserInstance() {
  const userQuerySignal = useQuery(currentUserSettingsQuery());
  const ratingsQuerySignal = useQuery(currentUserRatingsQuery());
  const favoritesQuerySignal = useQuery(currentUserFavoritesQuery());
  const { history, historyStatus } = useCurrentUserHistory();
  const droppedQuery = currentUserDroppedQuery();
  const watchlistQuery = currentUserWatchlistQuery();

  return {
    user: userQuerySignal,
    settings: userQuerySignal.pipe(map((query) => query.data ?? undefined)),
    history,
    historyStatus,
    ratings: ratingsQuerySignal.pipe(map((query) => query.data)),
    ratingsStatus: ratingsQuerySignal.pipe(
      map((result) => toSectionStatus({ result })),
    ),
    favorites: favoritesQuerySignal.pipe(map((query) => query.data)),
    favoritesStatus: favoritesQuerySignal.pipe(
      map((result) => toSectionStatus({ result })),
    ),
    watchlist: useSnapshot(watchlistQuery, {
      select: toWatchlistSnapshot,
      whileUnsettled: 'hold',
    }),
    watchlistStatus: useSnapshotStatus(watchlistQuery, {
      select: toWatchlistSnapshot,
    }),
    dropped: useSnapshot(droppedQuery, {
      select: toDroppedSnapshot,
      whileUnsettled: 'hold',
    }),
    // Never empty: no dropped shows is a known list like any other.
    droppedStatus: useSnapshotStatus(droppedQuery, {
      select: toDroppedSnapshot,
    }),
  };
}

// Memoize per AuthProvider scope so descendants share one instance of the
// user query chain. `AuthProvider` seeds the context; any call below it
// returns the same set of observables instead of spawning fresh
// `useQuery(...)` setups.
export function useUser(): UseUserInstance {
  return getOrCreateContext(USE_USER_CONTEXT_KEY, createUseUserInstance);
}
