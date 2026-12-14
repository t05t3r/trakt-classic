import { MOVIE_WATCHED_URL } from '$mocks/data/movies/MOVIE_WATCHED_URL.ts';
import { MoviesWatchedMappedMock } from '$mocks/data/movies/mapped/MoviesWatchedMappedMock.ts';
import { MoviesWatchedResponseMock } from '$mocks/data/movies/response/MoviesWatchedResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { movieWatchedQuery } from './movieWatchedQuery.ts';

describeDiscoverListQuery({
  name: 'movieWatchedQuery',
  query: movieWatchedQuery,
  url: MOVIE_WATCHED_URL,
  response: MoviesWatchedResponseMock,
  mapped: MoviesWatchedMappedMock,
  periodPath: (period) => `/movies/watched/${period}`,
});
