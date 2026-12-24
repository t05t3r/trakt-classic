import { HERETIC_SUMMARY_URL } from '$mocks/data/movies/HERETIC_SUMMARY_URL.ts';
import { MovieHereticCreditScenesResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticCreditScenesResponseMock.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';

export function serveCreditScenes(): void {
  server.use(
    http.get(
      HERETIC_SUMMARY_URL,
      () => HttpResponse.json(MovieHereticCreditScenesResponseMock),
    ),
  );
}
