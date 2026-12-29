import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { removeCommentReactionRequest } from './removeCommentReactionRequest.ts';

describeWriteRequest({
  name: 'removeCommentReactionRequest',
  request: (options) =>
    removeCommentReactionRequest({ id: 1001, type: 'love', ...options }),
  status: 204,
  sent: 'DELETE /comments/1001/reactions/love',
});
