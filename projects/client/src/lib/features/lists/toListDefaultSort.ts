import { DEFAULT_LIST_SORT } from '$lib/features/lists/_internal/DEFAULT_LIST_SORT.ts';
import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { SortBy } from '$lib/models/SortBy.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

// The API sends a List's sort as a plain string, which may name a key the menu lacks.
export function toListDefaultSort(
  { sortBy, sortHow }: Pick<MediaListSummary, 'sortBy' | 'sortHow'>,
): SortParam<SortBy> {
  const match = LIST_SORT.sorts.find(({ by }) => by === sortBy);
  if (match) return { by: match.by, how: sortHow };

  return DEFAULT_LIST_SORT;
}
