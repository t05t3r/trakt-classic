import { MOVIE_IDS_BODY } from '$mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { removeWatchedRequest } from './removeWatchedRequest.ts';

describeWriteRequest({
  name: 'removeWatchedRequest',
  request: (options) =>
    removeWatchedRequest({ body: MOVIE_IDS_BODY, ...options }),
  status: 200,
});
