import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import type { HotReleaseResponse } from '@trakt/api';

// Released the same Friday as Heretic, which the mocked watched history holds a play of.
export const MATRIX_ROW: HotReleaseResponse = {
  released: '2024-11-08',
  movie: MovieMatrixResponseMock,
};
