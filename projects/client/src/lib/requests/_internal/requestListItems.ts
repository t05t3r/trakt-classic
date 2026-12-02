import { api, type ApiParams } from '$lib/requests/api.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';

type ListItemsArgs = Parameters<
  ReturnType<typeof api>['lists']['items']['typedSorted']
>[0];

type RequestListItemsParams = Pick<ApiParams, 'fetch'> & {
  list: ListRef;
  params: Omit<ListItemsArgs['params'], 'id'>;
  query: ListItemsArgs['query'];
};

export function requestListItems(
  { fetch, list, params, query }: RequestListItemsParams,
) {
  if (list.kind === 'personal') {
    return api({ fetch }).users.lists.list.items.typedSorted({
      params: { ...params, id: list.user, list_id: list.slug },
      query,
    });
  }

  return api({ fetch }).lists.items.typedSorted({
    params: { ...params, id: `${list.id}` },
    query,
  });
}
