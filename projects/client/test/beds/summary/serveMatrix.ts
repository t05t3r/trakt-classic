import { MATRIX_SUMMARY_URL } from '$mocks/data/movies/MATRIX_SUMMARY_URL.ts';
import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import { server } from '$mocks/server.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { http, HttpResponse } from 'msw';

// Listed first, so it wins over the catch-all that fails every other Matrix request.
export function serveMatrix(): void {
  server.use(
    http.get(
      MATRIX_SUMMARY_URL,
      () => HttpResponse.json(MovieMatrixResponseMock),
    ),
    http.get(`${MATRIX_SUMMARY_URL}/*`, notFound),
  );
}
