import type { WatchedMovie } from '$lib/requests/queries/movies/movieWatchedQuery.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';

export const MoviesWatchedMappedMock: WatchedMovie[] = [
  {
    watchers: 4821,
    plays: 6013,
    ...MovieHereticMappedMock,
  },
  {
    watchers: 312,
    plays: 340,
    ...MovieMatrixMappedMock,
  },
];
