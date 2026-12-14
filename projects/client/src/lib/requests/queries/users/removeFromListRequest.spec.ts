import { MOVIE_IDS_BODY } from '$mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { removeFromListRequest } from './removeFromListRequest.ts';

describeWriteRequest({
  name: 'removeFromListRequest',
  request: (options) =>
    removeFromListRequest({ body: MOVIE_IDS_BODY, listId: 7, ...options }),
  status: 200,
});
