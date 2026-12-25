import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import {
  isProgressComplete,
  type ProgressCount,
} from '$lib/utils/media/isProgressComplete.ts';
import { findPlayHistory } from './_internal/findPlayHistory.ts';
import {
  isWatchedInHistory,
  type WatchedInHistoryTarget,
} from './isWatchedInHistory.ts';

export type WatchState = 'watched' | 'watching' | 'unwatched';

type ToWatchStateParams = {
  target: WatchedInHistoryTarget;
  history: UserHistory;
  // The target's own counts, which leave out what the history still holds.
  progress?: ProgressCount;
};

export function toWatchState(
  { progress, ...played }: ToWatchStateParams,
): WatchState {
  // Only its counts say so, since a reset show keeps its Plays.
  const isWatched = progress
    ? isProgressComplete(progress)
    : isWatchedInHistory(played);
  if (isWatched) return 'watched';

  return progress?.completed || findPlayHistory(played)?.plays
    ? 'watching'
    : 'unwatched';
}
