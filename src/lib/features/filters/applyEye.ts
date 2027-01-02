import type {
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';
import { toFailedStatus } from '$lib/features/query/toFailedStatus.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import type { EyeJudge } from './stores/useEyeJudge.ts';

export type EyedRows<T> = Readonly<{
  status: SectionStatus<ReadonlyArray<T>>;
  // False for a view that held nothing before the Hide.
  isEmptiedByHide: boolean;
}>;

type ApplyEyeParams<T> = {
  status: SectionStatus<ReadonlyArray<T>>;
  judge: NeverEmptyStatus<EyeJudge<T>>;
};

export function applyEye<T>(
  { status, judge }: ApplyEyeParams<T>,
): EyedRows<{ item: T; isFaded: boolean }> {
  const failed = toFailedStatus([status, judge]);
  if (failed) return { status: failed, isEmptiedByHide: false };

  // Shown before the judge is ready, an item could fade or leave later.
  if (judge.kind !== 'ready') return { status: judge, isEmptiedByHide: false };
  if (status.kind !== 'ready') return { status, isEmptiedByHide: false };

  const rows = status.data.flatMap((item) => {
    const mode = judge.data(item);

    return mode === 'hide' ? [] : [{ item, isFaded: mode === 'fade' }];
  });

  return {
    status: { kind: 'ready', data: rows },
    isEmptiedByHide: isEmpty(rows) && !isEmpty(status.data),
  };
}
