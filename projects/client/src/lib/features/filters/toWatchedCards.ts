import type {
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';
import type { UserDropped } from '$lib/features/auth/stores/useUser.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { applyEye, type EyedRows } from './applyEye.ts';
import { droppedAtOf } from './droppedAtOf.ts';
import type { EyeJudge, TargetCard } from './stores/useEyeJudge.ts';

export type WatchedCard<C extends TargetCard> = C & {
  isFaded: boolean;
  droppedAt?: Date;
};

type ToWatchedCardsParams<C extends TargetCard> = {
  status: SectionStatus<ReadonlyArray<C>>;
  judge: NeverEmptyStatus<EyeJudge<C>>;
  // Undefined until known; no card carries a dropped date then.
  dropped: UserDropped | undefined;
};

export function toWatchedCards<C extends TargetCard>(
  { status, judge, dropped }: ToWatchedCardsParams<C>,
): EyedRows<WatchedCard<C>> {
  const { status: eyed, isEmptiedByHide } = applyEye({ status, judge });
  if (eyed.kind !== 'ready') return { status: eyed, isEmptiedByHide };
  if (isEmpty(eyed.data)) return { status: { kind: 'empty' }, isEmptiedByHide };

  const cards = eyed.data.map(({ item, isFaded }) => ({
    ...item,
    isFaded,
    ...droppedAtOf(item, dropped),
  }));

  return { status: { kind: 'ready', data: cards }, isEmptiedByHide };
}
