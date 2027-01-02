import { api, type ApiParams } from '$lib/requests/api.ts';
import type { WatchlistRequest } from '@trakt/api';

type RemoveFromListParams = {
  body: WatchlistRequest;
  listId: string | number;
  // The List's owner: `me` would send a collaborating List's write to the viewer's own.
  userId: string;
} & ApiParams;

export function removeFromListRequest(
  { body, fetch, listId, onResponse, signal, userId }: RemoveFromListParams,
): Promise<void> {
  return api({ fetch, onResponse, signal })
    .users
    .lists
    .list
    .remove({
      params: {
        id: userId,
        list_id: `${listId}`,
      },
      body,
    })
    .then(() => undefined);
}
