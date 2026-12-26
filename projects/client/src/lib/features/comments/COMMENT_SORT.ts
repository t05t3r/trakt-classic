import type { SortParamSpec } from '$lib/features/view-params/stores/useSortParam.ts';

export type CommentSortBy =
  | 'popular'
  | 'replies'
  | 'plays'
  | 'rating'
  | 'added';

export const COMMENT_SORT = {
  param: 'sort',
  sorts: [
    { by: 'popular', how: 'desc', oneWay: true },
    { by: 'replies', how: 'desc', oneWay: true },
    { by: 'plays', how: 'desc', oneWay: true },
    { by: 'rating', how: 'desc' },
    { by: 'added', how: 'desc' },
  ],
} as const satisfies SortParamSpec<CommentSortBy>;
