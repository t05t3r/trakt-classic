import {
  type CommentsParams,
  defineCommentsQuery,
} from '$lib/requests/_internal/defineCommentsQuery.ts';

type CommentRepliesParams = { id: number } & CommentsParams;

export const commentRepliesQuery = defineCommentsQuery({
  key: 'commentReplies',
  dependencies: (params: CommentRepliesParams) => [params.id],
  route: ({ client, params, query }) =>
    client.comments.replies({ params: { id: `${params.id}` }, query }),
});
