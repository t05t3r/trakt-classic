import { MOVIE_IDS_BODY } from '$mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { markAsWatchedRequest } from './markAsWatchedRequest.ts';

describeWriteRequest({
  name: 'markAsWatchedRequest',
  request: (options) =>
    markAsWatchedRequest({ body: MOVIE_IDS_BODY, ...options }),
  status: 201,
});
