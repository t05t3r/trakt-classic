import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { applyWatchedFilter } from './applyWatchedFilter.ts';
import type { WatchedFilter } from './stores/useWatchedFilter.ts';
import { withWatchedKnown } from './withWatchedKnown.ts';

type WatchedRow<T> = { item: T; isFaded: boolean };

export type ToWatchedRowsParams<T, K> = {
  status: SectionStatus<ReadonlyArray<T>>;
  filter: WatchedFilter | null;
  known: SectionStatus<K>;
  isWatched: (item: T, known: K) => boolean;
  // Judged on the rows the filter leaves; without one, a list the filter empties stays ready.
  isEmpty?: (rows: ReadonlyArray<WatchedRow<T>>) => boolean;
};

export function toWatchedRows<T, K>(
  { status, filter, known, isWatched, isEmpty }: ToWatchedRowsParams<T, K>,
): SectionStatus<ReadonlyArray<WatchedRow<T>>> {
  const shown = withWatchedKnown({ status, filter, known });
  if (shown.kind !== 'ready') return shown;

  const rows = applyWatchedFilter({
    items: shown.data,
    filter,
    isWatched: (item) => known.kind === 'ready' && isWatched(item, known.data),
  });

  return isEmpty?.(rows) ? { kind: 'empty' } : { kind: 'ready', data: rows };
}
