import { api, type ApiParams } from '#lib/requests/api.ts';

type DeleteCommentParams = { id: number } & ApiParams;

export function deleteCommentRequest({
  fetch,
  id,
  onResponse,
  signal,
}: DeleteCommentParams): Promise<void> {
  return api({ fetch, onResponse, signal })
    .comments
    .delete({ params: { id: `${id}` } })
    .then(() => undefined);
}
