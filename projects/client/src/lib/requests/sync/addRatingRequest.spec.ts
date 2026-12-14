import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { addRatingRequest } from './addRatingRequest.ts';

describeWriteRequest({
  name: 'addRatingRequest',
  request: (options) =>
    addRatingRequest({
      body: { movies: [{ ids: { trakt: 1 }, rating: 8 }] },
      ...options,
    }),
  status: 201,
});
