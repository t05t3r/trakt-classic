import { MOVIE_IDS_BODY } from '$mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { removeRatingRequest } from './removeRatingRequest.ts';

describeWriteRequest({
  name: 'removeRatingRequest',
  request: (options) =>
    removeRatingRequest({ body: MOVIE_IDS_BODY, ...options }),
  status: 200,
});
