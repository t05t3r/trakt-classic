import type { MediaListsSort } from '$lib/requests/models/MediaListsSort.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { sortByValue } from '$lib/utils/sort/sortByValue.ts';

// Popularity has no value of its own, so it keeps the order the lists came in.
function toSortValue(
  list: MediaListSummary,
  by: MediaListsSort,
): number | null {
  switch (by) {
    case 'popular':
      return null;
    case 'likes':
      return list.likeCount;
    case 'comments':
      return list.commentCount;
    case 'items':
      return list.count;
    case 'added':
      return list.createdAt.getTime();
    case 'updated':
      return list.updatedAt.getTime();
  }
}

export function sortMediaLists(
  lists: ReadonlyArray<MediaListSummary>,
  sort: MediaListsSort,
): ReadonlyArray<MediaListSummary> {
  return sortByValue({
    items: lists,
    sort: { by: sort, how: 'desc' },
    valueOf: toSortValue,
  });
}
