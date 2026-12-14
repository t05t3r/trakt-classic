import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import type { MovieWatchedResponse } from '@trakt/api';

export const MoviesWatchedResponseMock: MovieWatchedResponse[] = [
  {
    watcher_count: 4821,
    play_count: 6013,
    collected_count: 977,
    movie: MovieHereticResponseMock,
  },
  {
    watcher_count: 312,
    play_count: 340,
    collected_count: 58,
    movie: MovieMatrixResponseMock,
  },
];
