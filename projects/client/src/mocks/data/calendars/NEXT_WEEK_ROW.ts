import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import type { HotReleaseResponse } from '@trakt/api';

// The Matrix again, a week after Heretic's release.
export const NEXT_WEEK_ROW: HotReleaseResponse = {
  released: '2024-11-15',
  movie: MovieMatrixResponseMock,
};
