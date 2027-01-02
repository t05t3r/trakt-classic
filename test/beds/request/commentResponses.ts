import type { CommentResponse } from '@trakt/api';
import { commentResponse } from '#test/beds/request/commentResponse.ts';

export function commentResponses(
  ...ids: ReadonlyArray<number>
): ReadonlyArray<CommentResponse> {
  return ids.map((id) => commentResponse({ id }));
}
