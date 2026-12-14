import { MOVIE_IDS_BODY } from '$mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { removeFromWatchlistRequest } from './removeFromWatchlistRequest.ts';

describeWriteRequest({
  name: 'removeFromWatchlistRequest',
  request: (options) =>
    removeFromWatchlistRequest({ body: MOVIE_IDS_BODY, ...options }),
  status: 200,
});
