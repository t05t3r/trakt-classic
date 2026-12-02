import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { SortBy } from '$lib/models/SortBy.ts';

const [FIRST_LIST_SORT] = LIST_SORT.sorts;

export const DEFAULT_LIST_SORT: SortParam<SortBy> = FIRST_LIST_SORT;
