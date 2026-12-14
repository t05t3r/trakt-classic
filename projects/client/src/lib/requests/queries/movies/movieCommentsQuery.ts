import {
  type CommentsParams,
  defineCommentsQuery,
} from '$lib/requests/_internal/defineCommentsQuery.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';

type MovieCommentsParams =
  & { slug: string; sort: CommentSortType }
  & CommentsParams;

export const movieCommentsQuery = defineCommentsQuery({
  key: 'movieComments',
  dependencies: (params: MovieCommentsParams) => [params.slug, params.sort],
  route: ({ client, params, query }) =>
    client.movies.comments({
      params: { id: params.slug, sort: params.sort },
      query,
    }),
});
