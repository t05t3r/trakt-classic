import { HERETIC_STATS_URL } from '$mocks/data/movies/HERETIC_STATS_URL.ts';
import { MovieHereticStatsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticStatsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';

// The stats that give a movie its number of comments.
export function serveCommentTotal(
  comments: number,
  url: string = HERETIC_STATS_URL,
): void {
  server.use(
    http.get(
      url,
      () => HttpResponse.json({ ...MovieHereticStatsResponseMock, comments }),
    ),
  );
}
