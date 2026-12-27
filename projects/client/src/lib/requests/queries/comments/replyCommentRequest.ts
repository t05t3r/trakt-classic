import { mapToWrittenComment } from '$lib/requests/_internal/mapToWrittenComment.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { CommentReplyParams } from '@trakt/api';

type ReplyCommentParams = {
  id: number;
  body: CommentReplyParams;
} & ApiParams;

export function replyCommentRequest({
  fetch,
  id,
  body,
  onResponse,
  signal,
}: ReplyCommentParams): Promise<MediaComment> {
  return api({ fetch, onResponse, signal })
    .comments
    .reply({ params: { id: `${id}` }, body })
    .then(mapToWrittenComment);
}
