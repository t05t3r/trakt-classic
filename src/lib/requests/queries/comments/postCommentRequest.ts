import { mapToWrittenComment } from '#lib/requests/_internal/mapToWrittenComment.ts';
import { api, type ApiParams } from '#lib/requests/api.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import type { CommentPostParams } from '@trakt/api';

type PostCommentParams = {
  body: CommentPostParams;
} & ApiParams;

export function postCommentRequest({
  fetch,
  body,
  onResponse,
  signal,
}: PostCommentParams): Promise<MediaComment> {
  return api({ fetch, onResponse, signal })
    .comments
    .post({ body })
    .then(mapToWrittenComment);
}
