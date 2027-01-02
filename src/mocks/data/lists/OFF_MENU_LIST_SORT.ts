import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';

// A List's own sort in a key the sort menu lacks, as the API sends it.
export const OFF_MENU_LIST_SORT = {
  by: 'imdb_rating',
  how: 'desc',
} as const satisfies SortParam<string>;
