import type { MovieBoxOfficeResponse } from '#lib/requests/queries/movies/movieBoxOfficeQuery.ts';
import { BOX_OFFICE_ROWS } from '#mocks/data/movies/BOX_OFFICE_ROWS.ts';
import { MovieHereticResponseMock } from '#mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { MovieMatrixResponseMock } from '#mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';

export const MoviesBoxOfficeResponseMock: MovieBoxOfficeResponse[] = BOX_OFFICE_ROWS.map(
  ({ revenue, ids }, index) => ({
    revenue,
    movie: {
      ...(index % 2 === 0 ? MovieHereticResponseMock : MovieMatrixResponseMock),
      ids,
    },
  }),
);
