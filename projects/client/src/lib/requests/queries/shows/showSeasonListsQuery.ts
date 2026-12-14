import {
  defineMediaListsQuery,
  type MediaListsParams,
} from '$lib/requests/_internal/defineMediaListsQuery.ts';

type ShowSeasonListsParams = { season: number } & MediaListsParams;

export const showSeasonListsQuery = defineMediaListsQuery({
  key: 'showSeasonLists',
  dependencies: (params: ShowSeasonListsParams) => [params.season],
  route: ({ client, params, path, query }) =>
    client.shows.season.lists({
      params: { ...path, season: params.season },
      query,
    }),
});
