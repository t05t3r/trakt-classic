import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useDeletedComments } from '$lib/features/media-actions/stores/useDeletedComments.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { commentRepliesQuery } from '$lib/requests/queries/comments/commentRepliesQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import { withoutDeleted } from '$lib/features/comments/_internal/withoutDeleted.ts';

// Every comments read has the same options type.
type CommentsQuery = ReturnType<typeof commentRepliesQuery>;

// The read's first page alone, which never asks for the next. A read whose every
// comment has been deleted since stays ready, with none to show.
export function useFirstComments(
  query: CommentsQuery,
): Observable<SectionStatus<ReadonlyArray<MediaComment>>> {
  return combineLatest([
    useInfiniteQuery(query),
    useDeletedComments().isDeleted,
  ]).pipe(
    map(([result, isDeleted]) => {
      const first = result.data?.pages.at(0);

      return toSectionStatus({
        result,
        select: () => first ? withoutDeleted(first, isDeleted).entries : [],
        isEmpty: () => isEmpty(first?.entries ?? []),
      });
    }),
  );
}
