import type { UserDropped } from '$lib/features/auth/stores/useUser.ts';
import type { PendingDropLookup } from './stores/usePendingDrops.ts';

type IsShowDroppedParams = {
  showId: number;
  dropped: UserDropped;
  isPending: PendingDropLookup;
};

// The Snapshot lags a Drop or a Restore, so the pending one wins.
export function isShowDropped(
  { showId, dropped, isPending }: IsShowDroppedParams,
): boolean {
  return isPending(showId) ?? dropped.shows.has(showId);
}
