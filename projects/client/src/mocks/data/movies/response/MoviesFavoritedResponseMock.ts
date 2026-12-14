import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import type { MovieFavoritedResponse } from '@trakt/api';

export const MoviesFavoritedResponseMock: MovieFavoritedResponse[] = [
  {
    user_count: 2210,
    movie: MovieHereticResponseMock,
  },
  {
    user_count: 95,
    movie: MovieMatrixResponseMock,
  },
];
