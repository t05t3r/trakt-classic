import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import type { MovieResponse } from '@trakt/api';

// Heretic with a scene both during and after its credits.
export const MovieHereticCreditScenesResponseMock: MovieResponse = {
  ...MovieHereticResponseMock,
  during_credits: true,
  after_credits: true,
};
