import {
  type CommentsParams,
  defineCommentsQuery,
} from '$lib/requests/_internal/defineCommentsQuery.ts';
import type { CommentSortType } from '$lib/requests/models/CommentSortType.ts';

type ShowCommentsParams =
  & { slug: string; sort: CommentSortType }
  & CommentsParams;

export const showCommentsQuery = defineCommentsQuery({
  key: 'showComments',
  dependencies: (params: ShowCommentsParams) => [params.slug, params.sort],
  route: ({ client, params, query }) =>
    client.shows.comments({
      params: { id: params.slug, sort: params.sort },
      query,
    }),
});
