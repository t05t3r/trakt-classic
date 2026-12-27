import { mapToWrittenComment } from '$lib/requests/_internal/mapToWrittenComment.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { CommentReplyParams } from '@trakt/api';

type EditCommentParams = {
  id: number;
  body: CommentReplyParams;
} & ApiParams;

export function editCommentRequest({
  fetch,
  id,
  body,
  onResponse,
  signal,
}: EditCommentParams): Promise<MediaComment> {
  return api({ fetch, onResponse, signal })
    .comments
    .edit({ params: { id: `${id}` }, body })
    .then(mapToWrittenComment);
}
