import {
  type CommentsParams,
  defineCommentsQuery,
} from '#lib/requests/_internal/defineCommentsQuery.ts';
import { COMMENT_REPLIES_KEY } from './COMMENT_REPLIES_KEY.ts';

type CommentRepliesParams = { id: number } & CommentsParams;

export const commentRepliesQuery = defineCommentsQuery({
  key: COMMENT_REPLIES_KEY,
  toAddress: ({ id }: CommentRepliesParams) => ({
    path: `/comments/${id}/replies`,
  }),
});
