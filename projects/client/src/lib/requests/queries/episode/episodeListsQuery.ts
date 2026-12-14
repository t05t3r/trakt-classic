import {
  defineMediaListsQuery,
  type MediaListsParams,
} from '$lib/requests/_internal/defineMediaListsQuery.ts';

type EpisodeListsParams =
  & { season: number; episode: number }
  & MediaListsParams;

export const episodeListsQuery = defineMediaListsQuery({
  key: 'episodeLists',
  dependencies: (params: EpisodeListsParams) => [
    params.season,
    params.episode,
  ],
  route: ({ client, params, path, query }) =>
    client.shows.episode.lists({
      params: { ...path, season: params.season, episode: params.episode },
      query,
    }),
});
