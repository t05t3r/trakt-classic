import type {
  ProgressSortBy,
  ProgressView,
} from '$lib/features/progress/PROGRESS_SORTS.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';

// A union over the views, so a check on `view` narrows the sort's names.
export type ProgressFilters = {
  [V in ProgressView]: Readonly<
    { view: V; sort: SortParam<ProgressSortBy<V>> }
  >;
}[ProgressView];
