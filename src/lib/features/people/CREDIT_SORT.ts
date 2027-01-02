import type { SortParamSpec } from '$lib/features/view-params/stores/useSortParam.ts';

export type CreditSortBy =
  | 'released'
  | 'title'
  | 'runtime'
  | 'episodes'
  | 'percentage'
  | 'votes';

export const CREDIT_SORT = {
  param: 'sort',
  sorts: [
    { by: 'released', how: 'desc' },
    { by: 'title', how: 'asc' },
    { by: 'runtime', how: 'desc' },
    { by: 'episodes', how: 'desc' },
    { by: 'percentage', how: 'desc' },
    { by: 'votes', how: 'desc' },
  ],
} as const satisfies SortParamSpec<CreditSortBy>;
