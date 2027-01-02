import { api, type ApiParams } from '$lib/requests/api.ts';

type UnlikeListParams = { listId: number } & ApiParams;

export function unlikeListRequest({
  fetch,
  listId,
  onResponse,
  signal,
}: UnlikeListParams): Promise<void> {
  return api({ fetch, onResponse, signal })
    .lists.unlike({
      params: {
        id: `${listId}`,
      },
    })
    .then(() => undefined);
}
