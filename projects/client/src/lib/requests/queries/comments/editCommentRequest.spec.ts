import { COMMENT_URL } from '$mocks/data/comments/COMMENT_URL.ts';
import { describeCommentWriteRequest } from '$test/beds/request/describeCommentWriteRequest.ts';
import { editCommentRequest } from './editCommentRequest.ts';

const BODY = {
  comment: 'I liked it less this time.',
  spoiler: false,
  gif: { url: 'https://static.klipy.com/bravo.webp' },
};

describeCommentWriteRequest({
  name: 'editCommentRequest',
  request: (options) =>
    editCommentRequest({ id: 1001, body: BODY, ...options }),
  method: 'put',
  url: COMMENT_URL,
  status: 200,
  sent: 'PUT /comments/1001/',
  body: BODY,
});
