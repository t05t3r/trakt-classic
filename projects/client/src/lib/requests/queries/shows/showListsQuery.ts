import { defineMediaListsQuery } from '$lib/requests/_internal/defineMediaListsQuery.ts';

export const showListsQuery = defineMediaListsQuery({
  key: 'showLists',
  dependencies: () => [],
  route: ({ client, path, query }) =>
    client.shows.lists({ params: path, query }),
});
