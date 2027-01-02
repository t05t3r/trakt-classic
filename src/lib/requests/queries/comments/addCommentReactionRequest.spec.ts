import { describeWriteRequest } from '#test/beds/request/describeWriteRequest.ts';
import { addCommentReactionRequest } from './addCommentReactionRequest.ts';

describeWriteRequest({
  name: 'addCommentReactionRequest',
  request: (options) =>
    addCommentReactionRequest({ id: 1001, type: 'love', ...options }),
  status: 204,
  sent: 'POST /comments/1001/reactions/love',
});
