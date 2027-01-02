import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import {
  isWatchedInHistory,
  type WatchedInHistoryTarget,
} from './isWatchedInHistory.ts';

type CountWatchedParams = {
  targets: ReadonlyArray<WatchedInHistoryTarget>;
  history: UserHistory;
};

export function countWatched(
  { targets, history }: CountWatchedParams,
): number {
  return targets.filter((target) => isWatchedInHistory({ target, history }))
    .length;
}
