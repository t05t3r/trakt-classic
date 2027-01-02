import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import { toSectionStatus } from '#lib/features/query/toSectionStatus.ts';
import { useInfiniteQuery } from '#lib/features/query/useQuery.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import type { commentRepliesQuery } from '#lib/requests/queries/comments/commentRepliesQuery.ts';
import { isEmpty } from '#lib/utils/array/isEmpty.ts';
import { combineLatest, map, type Observable } from 'rxjs';
import type { useShownComments } from './useShownComments.ts';

// Every comments read has the same options type.
type CommentsQuery = ReturnType<typeof commentRepliesQuery>;

// The read's first page alone, which never asks for the next. A read whose every
// comment has been deleted since stays ready, with none to show.
export function useFirstComments(
  query: CommentsQuery,
  shown$: ReturnType<typeof useShownComments>,
): Observable<SectionStatus<ReadonlyArray<MediaComment>>> {
  return combineLatest([
    useInfiniteQuery(query),
    shown$,
  ]).pipe(
    map(([result, toShown]) => {
      const first = result.data?.pages.at(0);
      const shown = first ? toShown(first).entries : [];

      return toSectionStatus({
        result,
        select: () => shown,
        isEmpty: () => isEmpty(first?.entries ?? []) && isEmpty(shown),
      });
    }),
  );
}
