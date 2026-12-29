import { COMMENTS_PAGE_SIZE } from '$lib/features/comments/_internal/COMMENTS_PAGE_SIZE.ts';
import type { CommentResponse } from '@trakt/api';
import { commentResponses } from '$test/beds/request/commentResponses.ts';
import { pageIds } from '$test/beds/request/pageIds.ts';

type CommentPageParams = {
  page: number;
  count?: number;
};

export function commentPage(
  { page, count }: CommentPageParams,
): ReadonlyArray<CommentResponse> {
  return commentResponses(
    ...pageIds({ page, pageSize: COMMENTS_PAGE_SIZE, count }),
  );
}
