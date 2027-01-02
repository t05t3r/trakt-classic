import { DEFAULT_LIST_SORT } from '#lib/features/lists/_internal/DEFAULT_LIST_SORT.ts';
import type { ListItemsValues } from '#lib/features/lists/stores/useListItems.ts';
import { FIRST_PAGE } from '#lib/utils/FIRST_PAGE.ts';

// A list page's values while it sets no param, under any list's types.
export const DEFAULT_LIST_VALUES: ListItemsValues<never> = {
  sort: DEFAULT_LIST_SORT,
  type: null,
  genre: null,
  hidden: {},
  term: '',
  page: FIRST_PAGE,
};
