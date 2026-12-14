import { COMMENTS_PAGE_SIZE } from '$lib/features/comments/_internal/COMMENTS_PAGE_SIZE.ts';
import type { CommentResponse } from '@trakt/api';
import { commentResponse } from '$test/beds/request/commentResponse.ts';
import { pageIds } from '$test/beds/request/pageIds.ts';

type CommentPageParams = {
  page: number;
  count?: number;
};

export function commentPage(
  { page, count }: CommentPageParams,
): ReadonlyArray<CommentResponse> {
  return pageIds({ page, pageSize: COMMENTS_PAGE_SIZE, count })
    .map((id) => commentResponse({ id }));
}
