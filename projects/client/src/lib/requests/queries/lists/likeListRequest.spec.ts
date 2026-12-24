import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { likeListRequest } from './likeListRequest.ts';

describeWriteRequest({
  name: 'likeListRequest',
  request: (options) => likeListRequest({ listId: 7, ...options }),
  status: 204,
});
