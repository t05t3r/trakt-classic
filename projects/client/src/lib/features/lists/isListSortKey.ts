import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
import type { SortBy } from '$lib/models/SortBy.ts';

export function isListSortKey(by: string): by is SortBy {
  return LIST_SORT.sorts.some((sort) => sort.by === by);
}
