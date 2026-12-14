import {
  type CommentsParams,
  defineCommentsQuery,
} from '$lib/requests/_internal/defineCommentsQuery.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';

type ShowSeasonCommentsParams =
  & { slug: string; season: number; sort: CommentSortType }
  & CommentsParams;

export const showSeasonCommentsQuery = defineCommentsQuery({
  key: 'showSeasonComments',
  dependencies: (params: ShowSeasonCommentsParams) => [
    params.slug,
    params.season,
    params.sort,
  ],
  route: ({ client, params, query }) =>
    client.shows.season.comments({
      params: { id: params.slug, season: params.season, sort: params.sort },
      query,
    }),
});
