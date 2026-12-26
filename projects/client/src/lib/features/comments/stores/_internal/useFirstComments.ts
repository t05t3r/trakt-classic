import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { commentRepliesQuery } from '$lib/requests/queries/comments/commentRepliesQuery.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';
import { map, type Observable } from 'rxjs';

// Every comments read has the same options type.
type CommentsQuery = ReturnType<typeof commentRepliesQuery>;

// The read's first page alone, which never asks for the next.
export function useFirstComments(
  query: CommentsQuery,
): Observable<SectionStatus<ReadonlyArray<MediaComment>>> {
  return useInfiniteQuery(query).pipe(
    map((result) =>
      toSectionStatus({
        result,
        select: ({ pages }) => pages.at(0)?.entries ?? [],
        isEmpty,
      })
    ),
  );
}
