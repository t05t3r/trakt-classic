import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { SortBy } from '$lib/models/SortBy.ts';

export const LIST_DEFAULT_SORT = {
  by: 'title',
  how: 'desc',
} as const satisfies SortParam<SortBy>;
