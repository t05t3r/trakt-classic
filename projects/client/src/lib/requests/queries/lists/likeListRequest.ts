import { api, type ApiParams } from '$lib/requests/api.ts';

type LikeListParams = { listId: number } & ApiParams;

export function likeListRequest({
  fetch,
  listId,
  onResponse,
  signal,
}: LikeListParams): Promise<void> {
  return api({ fetch, onResponse, signal })
    .lists.like({
      params: {
        id: `${listId}`,
      },
    })
    .then(() => undefined);
}
