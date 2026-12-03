import { DEFAULT_LIST_SORT } from '$lib/features/lists/_internal/DEFAULT_LIST_SORT.ts';
import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';

// The API sorts a List by any key it sends, the ones the menu lacks included.
export function toListDefaultSort(
  { sortBy, sortHow }: Pick<MediaListSummary, 'sortBy' | 'sortHow'>,
): SortParam<string> {
  // Every API sort key is snake case; any other would bend the items path.
  if (!/^[a-z_]+$/.test(sortBy)) return DEFAULT_LIST_SORT;

  return { by: sortBy, how: sortHow };
}
