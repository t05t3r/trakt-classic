import { COMMENTS_URL } from '$mocks/data/comments/COMMENTS_URL.ts';
import { describeCommentWriteRequest } from '$test/beds/request/describeCommentWriteRequest.ts';
import { postCommentRequest } from './postCommentRequest.ts';

const BODY = {
  comment: 'I loved every minute.',
  spoiler: true,
  season: { ids: { trakt: 7 } },
};

describeCommentWriteRequest({
  name: 'postCommentRequest',
  request: (options) => postCommentRequest({ body: BODY, ...options }),
  method: 'post',
  url: COMMENTS_URL,
  status: 201,
  sent: 'POST /comments/',
  body: BODY,
});
