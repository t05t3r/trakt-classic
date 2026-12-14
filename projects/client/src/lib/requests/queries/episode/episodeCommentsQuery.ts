import {
  type CommentsParams,
  defineCommentsQuery,
} from '$lib/requests/_internal/defineCommentsQuery.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';

type EpisodeCommentsParams =
  & { slug: string; season: number; episode: number; sort: CommentSortType }
  & CommentsParams;

export const episodeCommentsQuery = defineCommentsQuery({
  key: 'episodeComments',
  dependencies: (params: EpisodeCommentsParams) => [
    params.slug,
    params.season,
    params.episode,
    params.sort,
  ],
  route: ({ client, params, query }) =>
    client.shows.episode.comments({
      params: {
        id: params.slug,
        season: params.season,
        episode: params.episode,
        sort: params.sort,
      },
      query,
    }),
});
