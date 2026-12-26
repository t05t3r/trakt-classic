import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { UserRatingsResponseMock } from '$mocks/data/users/response/UserRatingsResponseMock.ts';

export const RATINGS_MOVIE_ROW = assertDefined(
  UserRatingsResponseMock.find((row) => row.type === 'movie'),
);
