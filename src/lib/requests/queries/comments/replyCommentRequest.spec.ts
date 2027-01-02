import { COMMENT_REPLIES_URL } from '#mocks/data/comments/COMMENT_REPLIES_URL.ts';
import { describeCommentWriteRequest } from '#test/beds/request/describeCommentWriteRequest.ts';
import { replyCommentRequest } from './replyCommentRequest.ts';

const BODY = { comment: 'I could not agree more.', spoiler: false };

describeCommentWriteRequest({
  name: 'replyCommentRequest',
  request: (options) =>
    replyCommentRequest({ id: 1001, body: BODY, ...options }),
  method: 'post',
  url: COMMENT_REPLIES_URL,
  status: 201,
  sent: 'POST /comments/1001/replies',
  body: BODY,
});
