import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import type { UserDropped } from '$lib/features/auth/stores/useUser.ts';
import { isWatchedInHistory } from '$lib/features/media-actions/isWatchedInHistory.ts';
import type { MediaCard } from '$lib/features/media-card/toMediaCard.ts';
import { toWatchedRows, type ToWatchedRowsParams } from './toWatchedRows.ts';

export type TargetCard = { card: Pick<MediaCard, 'target'> };

export type WatchedCard<C extends TargetCard> = C & {
  isFaded: boolean;
  droppedAt?: Date;
};

type ToWatchedCardsParams<C extends TargetCard> =
  & Pick<ToWatchedRowsParams<C, UserHistory>, 'status' | 'filter' | 'isEmpty'>
  & {
    historyStatus: SectionStatus<UserHistory>;
    // No card carries a dropped date when omitted.
    dropped?: UserDropped;
  };

// The card's target is the one its Watch writes, so the eye reads the same item.
function isCardWatched({ card }: TargetCard, history: UserHistory): boolean {
  return isWatchedInHistory({ target: card.target, history });
}

function droppedAtOf(
  { card: { target } }: TargetCard,
  dropped: UserDropped | undefined,
): Date | undefined {
  return target.type === 'show' ? dropped?.shows.get(target.id) : undefined;
}

export function toWatchedCards<C extends TargetCard>(
  { status, filter, historyStatus, dropped, isEmpty }: ToWatchedCardsParams<C>,
): SectionStatus<ReadonlyArray<WatchedCard<C>>> {
  const rows = toWatchedRows({
    status,
    filter,
    known: historyStatus,
    isWatched: isCardWatched,
    isEmpty,
  });
  if (rows.kind !== 'ready') return rows;

  return {
    kind: 'ready',
    data: rows.data.map(({ item, isFaded }) => {
      const droppedAt = droppedAtOf(item, dropped);

      return { ...item, isFaded, ...(droppedAt && { droppedAt }) };
    }),
  };
}
