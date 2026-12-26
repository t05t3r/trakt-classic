import type { SortParam } from '$lib/features/view-params/stores/useSortParam.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';
import type { CommentSortBy } from '../COMMENT_SORT.ts';

// The API's order for a sort of the comments page.
export function toCommentSortType(
  { by, how }: SortParam<CommentSortBy>,
): CommentSortType {
  switch (by) {
    case 'popular':
      return 'likes';
    case 'rating':
      return how === 'asc' ? 'lowest' : 'highest';
    case 'added':
      return how === 'asc' ? 'oldest' : 'newest';
    default:
      return by;
  }
}
