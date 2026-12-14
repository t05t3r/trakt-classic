import { MOVIE_IDS_BODY } from '$mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { removeFromFavoritesRequest } from './removeFromFavoritesRequest.ts';

describeWriteRequest({
  name: 'removeFromFavoritesRequest',
  request: (options) =>
    removeFromFavoritesRequest({ body: MOVIE_IDS_BODY, ...options }),
  status: 200,
});
