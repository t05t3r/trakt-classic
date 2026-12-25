import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { findPlayHistory } from './_internal/findPlayHistory.ts';
import {
  isWatchedInHistory,
  type WatchedInHistoryTarget,
} from './isWatchedInHistory.ts';

export type WatchState = 'watched' | 'watching' | 'unwatched';

type ToWatchStateParams = {
  target: WatchedInHistoryTarget;
  history: UserHistory;
};

export function toWatchState(params: ToWatchStateParams): WatchState {
  if (isWatchedInHistory(params)) return 'watched';

  return findPlayHistory(params)?.plays ? 'watching' : 'unwatched';
}
