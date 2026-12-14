import { MOVIE_IDS_BODY } from '$mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { addToWatchlistRequest } from './addToWatchlistRequest.ts';

describeWriteRequest({
  name: 'addToWatchlistRequest',
  request: (options) =>
    addToWatchlistRequest({ body: MOVIE_IDS_BODY, ...options }),
  status: 201,
});
