import type { SortParamSpec } from '$lib/features/view-params/stores/useSortParam.ts';

export type PeopleSortBy = 'billing' | 'name' | 'role';

export const PEOPLE_SORT = {
  param: 'sort',
  sorts: [
    { by: 'billing', how: 'asc' },
    { by: 'name', how: 'asc' },
    { by: 'role', how: 'asc' },
  ],
} as const satisfies SortParamSpec<PeopleSortBy>;
