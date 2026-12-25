import {
  type CommentsParams,
  defineCommentsQuery,
} from '$lib/requests/_internal/defineCommentsQuery.ts';

type CommentRepliesParams = { id: number } & CommentsParams;

export const commentRepliesQuery = defineCommentsQuery({
  key: 'commentReplies',
  toAddress: ({ id }: CommentRepliesParams) => ({
    path: `/comments/${id}/replies`,
  }),
});
