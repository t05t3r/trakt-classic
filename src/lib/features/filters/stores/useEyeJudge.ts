import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type { NeverEmptyStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { UserHistory } from '#lib/features/auth/stores/useCurrentUserHistory.ts';
import { useUser } from '#lib/features/auth/stores/useUser.ts';
import {
  EYE_STATES,
  type EyeMode,
  type EyeState,
  type EyeStates,
} from '#lib/features/filters/EYE_STATES.ts';
import { hasTargetAired } from '#lib/features/media-actions/hasTargetAired.ts';
import { isShowDropped } from '#lib/features/media-actions/isShowDropped.ts';
import { usePendingDrops } from '#lib/features/media-actions/stores/usePendingDrops.ts';
import {
  toWatchState,
  type WatchState,
} from '#lib/features/media-actions/toWatchState.ts';
import type { MediaCard } from '#lib/features/media-card/toMediaCard.ts';
import { toFailedStatus } from '#lib/features/query/toFailedStatus.ts';
import type { TargetMediaType } from '#lib/requests/models/TargetMediaType.ts';
import { toKnownDate } from '#lib/utils/date/toKnownDate.ts';
import {
  isProgressComplete,
  type ProgressCount,
} from '#lib/utils/media/isProgressComplete.ts';
import { combineLatest, map, type Observable, of, switchMap } from 'rxjs';

export type TargetCard = { card: Pick<MediaCard, 'target'> };

export type EyeJudge<T> = (row: T) => EyeMode | null;

export type EyeReading<T> = Readonly<{
  states: EyeStates;
  judge: NeverEmptyStatus<EyeJudge<T>>;
}>;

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

type EyeSources<T> = {
  // A row's own counts, which answer Watched with no store.
  progressOf?: (row: T) => ProgressCount;
  // What Self matches; without it, nothing.
  isSelf?: (row: T) => boolean;
};

type IsMatch<T> = (row: T) => boolean;
type EyeRule<T> = Readonly<{
  store: EyeStore | null;
  toMatch: (statuses: StoreStatuses) => IsMatch<T>;
}>;
type EyeRules<T> = Readonly<Record<EyeState, EyeRule<T>>>;

const holdsTarget = ({ card: { target } }: TargetCard, held: TargetsByType) =>
  held[`${target.type}s` as const].has(target.id);

function toEyeRules<T extends TargetCard>(
  { progressOf, isSelf = () => false }: EyeSources<T>,
): EyeRules<T> {
  const ruleOf = <S extends EyeStore>(
    store: S,
    matches: (row: T, data: EyeStores[S]) => boolean,
  ): EyeRule<T> => ({
    store,
    toMatch: (statuses) => {
      const status: NeverEmptyStatus<EyeStores[S]> | null = statuses[store];
      // Not reached by a judge in use, which waits for every store its states need.
      if (status?.kind !== 'ready') return () => false;

      return (row) => matches(row, status.data);
    },
  });
  const storelessRule = (isMatch: IsMatch<T>): EyeRule<T> => ({
    store: null,
    toMatch: () => isMatch,
  });
  const watchStateRule = (state: WatchState) =>
    ruleOf(
      'history',
      (row, history) =>
        toWatchState({
          target: row.card.target,
          history,
          progress: progressOf?.(row),
        }) === state,
    );

  return {
    watched: progressOf
      ? storelessRule((row) => isProgressComplete(progressOf(row)))
      : watchStateRule('watched'),
    watching: watchStateRule('watching'),
    unwatched: watchStateRule('unwatched'),
    dropped: ruleOf(
      'isDropped',
      ({ card: { target } }, isDropped) =>
        target.type === 'show' && isDropped(target.id),
    ),
    watchlisted: ruleOf('watchlist', holdsTarget),
    unwatchlisted: ruleOf('watchlist', (row, held) => !holdsTarget(row, held)),
    rated: ruleOf('ratings', holdsTarget),
    unrated: ruleOf('ratings', (row, held) => !holdsTarget(row, held)),
    released: storelessRule(({ card }) => hasTargetAired(card.target)),
    unreleased: storelessRule(({ card }) => !hasTargetAired(card.target)),
    noreleasedate: storelessRule(({ card }) =>
      !toKnownDate(card.target.airDate)
    ),
    self: storelessRule(isSelf),
  };
}

type ToJudgeParams<T> = {
  states: EyeStates;
  rules: EyeRules<T>;
  statuses: StoreStatuses;
};

function toJudge<T>(
  { states, rules, statuses }: ToJudgeParams<T>,
): EyeJudge<T> {
  const matchesOf = (mode: EyeMode) =>
    EYE_STATES
      .filter((state) => states[state] === mode)
      .map((state) => rules[state].toMatch(statuses));
  const hidden = matchesOf('hide');
  const faded = matchesOf('fade');

  return (row) => {
    const isMatched = (isMatch: IsMatch<T>) => isMatch(row);
    if (hidden.some(isMatched)) return 'hide';

    return faded.some(isMatched) ? 'fade' : null;
  };
}

function toJudgeStatus<T>(
  params: ToJudgeParams<T>,
): NeverEmptyStatus<EyeJudge<T>> {
  const reads = Object.values(params.statuses).filter((status) =>
    status !== null
  );
  const failed = toFailedStatus(reads);
  if (failed) return failed;
  if (reads.some(({ kind }) => kind === 'loading')) return LOADING_STATUS;

  return { kind: 'ready', data: toJudge(params) };
}

// Judges a row by its card's own target: hidden, faded or neither under the set states.
export function useEyeJudge<T extends TargetCard>(
  states: Observable<EyeStates>,
  sources: EyeSources<T> = {},
): Observable<EyeReading<T>> {
  const rules = toEyeRules(sources);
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
        .map((state) => rules[state].store),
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
          judge: toJudgeStatus({ states: current, rules, statuses }),
        })),
      )
    ),
  );
}
