import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { unlikeListRequest } from './unlikeListRequest.ts';

describeWriteRequest({
  name: 'unlikeListRequest',
  request: (options) => unlikeListRequest({ listId: 7, ...options }),
  status: 204,
});
