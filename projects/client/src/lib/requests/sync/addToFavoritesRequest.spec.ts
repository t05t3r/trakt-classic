import { MOVIE_IDS_BODY } from '$mocks/data/sync/MOVIE_IDS_BODY.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { addToFavoritesRequest } from './addToFavoritesRequest.ts';

describeWriteRequest({
  name: 'addToFavoritesRequest',
  request: (options) =>
    addToFavoritesRequest({ body: MOVIE_IDS_BODY, ...options }),
  status: 201,
});
