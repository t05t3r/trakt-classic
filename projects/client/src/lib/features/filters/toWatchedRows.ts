import type {
  NeverEmptyStatus,
  SectionStatus,
} from '$lib/components/feedback/SectionStatus.ts';
import { applyEye } from './applyEye.ts';
import type { EyeJudge } from './stores/useEyeJudge.ts';
import type { WatchedFilter } from './stores/useWatchedFilter.ts';

type ToWatchedRowsParams<T, K> = {
  status: SectionStatus<ReadonlyArray<T>>;
  filter: WatchedFilter | null;
  known: SectionStatus<K>;
  isWatched: (item: T, known: K) => boolean;
};

function toWatchedJudge<T, K>(
  { filter, known, isWatched }: Omit<ToWatchedRowsParams<T, K>, 'status'>,
): NeverEmptyStatus<EyeJudge<T>> {
  if (filter === null || known.kind === 'empty') {
    return { kind: 'ready', data: () => null };
  }
  if (known.kind !== 'ready') return known;

  return {
    kind: 'ready',
    data: (item) => isWatched(item, known.data) ? filter : null,
  };
}

export function toWatchedRows<T, K>(
  { status, ...watching }: ToWatchedRowsParams<T, K>,
): SectionStatus<ReadonlyArray<{ item: T; isFaded: boolean }>> {
  return applyEye({ status, judge: toWatchedJudge(watching) }).status;
}
