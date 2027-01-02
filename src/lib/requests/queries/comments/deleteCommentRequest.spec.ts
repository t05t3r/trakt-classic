import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { deleteCommentRequest } from './deleteCommentRequest.ts';

describeWriteRequest({
  name: 'deleteCommentRequest',
  request: (options) => deleteCommentRequest({ id: 1001, ...options }),
  status: 204,
  sent: 'DELETE /comments/1001/',
});
