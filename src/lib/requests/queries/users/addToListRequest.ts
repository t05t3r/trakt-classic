import { api, type ApiParams } from '#lib/requests/api.ts';
import type { WatchlistRequest } from '@trakt/api';

type AddToListParams = {
  body: WatchlistRequest;
  listId: string | number;
  // The List's owner: `me` would send a collaborating List's write to the viewer's own.
  userId: string;
} & ApiParams;

export function addToListRequest(
  { body, fetch, listId, onResponse, signal, userId }: AddToListParams,
): Promise<void> {
  return api({ fetch, onResponse, signal })
    .users
    .lists
    .list
    .add({
      params: {
        id: userId,
        list_id: `${listId}`,
      },
      body,
    })
    .then(() => undefined);
}
