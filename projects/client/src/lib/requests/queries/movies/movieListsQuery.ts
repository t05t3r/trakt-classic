import { defineMediaListsQuery } from '$lib/requests/_internal/defineMediaListsQuery.ts';

export const movieListsQuery = defineMediaListsQuery({
  key: 'movieLists',
  dependencies: () => [],
  route: ({ client, path, query }) =>
    client.movies.lists({ params: path, query }),
});
