import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { NeverEmptyStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import {
  EYE_STATES,
  type EyeState,
  type EyeStates,
} from '$lib/features/filters/EYE_STATES.ts';
import { hasTargetAired } from '$lib/features/media-actions/hasTargetAired.ts';
import { isShowDropped } from '$lib/features/media-actions/isShowDropped.ts';
import { usePendingDrops } from '$lib/features/media-actions/stores/usePendingDrops.ts';
import {
  toWatchState,
  type WatchState,
} from '$lib/features/media-actions/toWatchState.ts';
import type { MediaCard } from '$lib/features/media-card/toMediaCard.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import type { TargetMediaType } from '$lib/requests/models/TargetMediaType.ts';
import { toKnownDate } from '$lib/utils/date/toKnownDate.ts';
import { combineLatest, map, type Observable, of, switchMap } from 'rxjs';
import type { WatchedFilter } from './useWatchedFilter.ts';

export type TargetCard = { card: Pick<MediaCard, 'target'> };

export type EyeJudge<T> = (row: T) => WatchedFilter | null;

export type EyeReading<T> = Readonly<{
  states: EyeStates;
  judge: NeverEmptyStatus<EyeJudge<T>>;
}>;

type Target = TargetCard['card']['target'];
type TargetsByType = Readonly<
  Record<`${TargetMediaType}s`, ReadonlyMap<number, unknown>>
>;

type EyeStores = {
  history: UserHistory;
  isDropped: (showId: number) => boolean;
  watchlist: TargetsByType;
  ratings: TargetsByType;
};
type EyeStore = keyof EyeStores;

// Null for a store no set state needs.
type StoreStatuses = Readonly<
  { [S in EyeStore]: NeverEmptyStatus<EyeStores[S]> | null }
>;

type IsMatch = (target: Target) => boolean;
type EyeRule = Readonly<{
  store: EyeStore | null;
  toMatch: (statuses: StoreStatuses) => IsMatch;
}>;

function ruleOf<S extends EyeStore>(
  store: S,
  matches: (target: Target, data: EyeStores[S]) => boolean,
): EyeRule {
  return {
    store,
    toMatch: (statuses) => {
      const status: NeverEmptyStatus<EyeStores[S]> | null = statuses[store];
      // Not reached by a judge in use, which waits for every store its states need.
      if (status?.kind !== 'ready') return () => false;

      return (target) => matches(target, status.data);
    },
  };
}

function storelessRule(matches: IsMatch): EyeRule {
  return { store: null, toMatch: () => matches };
}

const watchStateRule = (state: WatchState) =>
  ruleOf(
    'history',
    (target, history) => toWatchState({ target, history }) === state,
  );

const holdsTarget = ({ type, id }: Target, targets: TargetsByType) =>
  targets[`${type}s` as const].has(id);

const EYE_RULES: Readonly<Record<EyeState, EyeRule>> = {
  watched: watchStateRule('watched'),
  watching: watchStateRule('watching'),
  unwatched: watchStateRule('unwatched'),
  dropped: ruleOf(
    'isDropped',
    ({ type, id }, isDropped) => type === 'show' && isDropped(id),
  ),
  watchlisted: ruleOf('watchlist', holdsTarget),
  unwatchlisted: ruleOf('watchlist', (...args) => !holdsTarget(...args)),
  rated: ruleOf('ratings', holdsTarget),
  unrated: ruleOf('ratings', (...args) => !holdsTarget(...args)),
  released: storelessRule(hasTargetAired),
  unreleased: storelessRule((target) => !hasTargetAired(target)),
  noreleasedate: storelessRule(({ airDate }) => !toKnownDate(airDate)),
};

function toJudge<T extends TargetCard>(
  states: EyeStates,
  statuses: StoreStatuses,
): EyeJudge<T> {
  const matchesOf = (mode: WatchedFilter) =>
    EYE_STATES
      .filter((state) => states[state] === mode)
      .map((state) => EYE_RULES[state].toMatch(statuses));
  const hidden = matchesOf('hide');
  const faded = matchesOf('fade');

  return ({ card: { target } }) => {
    const isMatched = (isMatch: IsMatch) => isMatch(target);
    if (hidden.some(isMatched)) return 'hide';

    return faded.some(isMatched) ? 'fade' : null;
  };
}

function toJudgeStatus<T extends TargetCard>(
  states: EyeStates,
  statuses: StoreStatuses,
): NeverEmptyStatus<EyeJudge<T>> {
  const reads = Object.values(statuses).filter((status) => status !== null);
  const failed = toFailedStatus(reads);
  if (failed) return failed;
  if (reads.some(({ kind }) => kind === 'loading')) return LOADING_STATUS;

  return { kind: 'ready', data: toJudge(states, statuses) };
}

// Judges a row by its card's own target: hidden, faded or neither under the set states.
export function useEyeJudge<T extends TargetCard>(
  states: Observable<EyeStates>,
): Observable<EyeReading<T>> {
  const { historyStatus, droppedStatus, watchlistStatus, ratingsStatus } =
    useUser();
  const dropped = combineLatest([droppedStatus, usePendingDrops()]).pipe(
    map(([status, isPending]): NeverEmptyStatus<EyeStores['isDropped']> => {
      if (status.kind !== 'ready') return status;

      return {
        kind: 'ready',
        data: (showId) =>
          isShowDropped({ showId, dropped: status.data, isPending }),
      };
    }),
  );

  const readStores = (current: EyeStates): Observable<StoreStatuses> => {
    const needed = new Set(
      EYE_STATES
        .filter((state) => current[state])
        .map((state) => EYE_RULES[state].store),
    );
    const readNeeded = <S>(store: EyeStore, status: Observable<S>) =>
      needed.has(store) ? status : of(null);

    return combineLatest({
      history: readNeeded('history', historyStatus),
      isDropped: readNeeded('isDropped', dropped),
      watchlist: readNeeded('watchlist', watchlistStatus),
      ratings: readNeeded('ratings', ratingsStatus),
    });
  };

  return states.pipe(
    switchMap((current) =>
      readStores(current).pipe(
        map((statuses) => ({
          states: current,
          judge: toJudgeStatus<T>(current, statuses),
        })),
      )
    ),
  );
}
