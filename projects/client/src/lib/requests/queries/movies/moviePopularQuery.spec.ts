import { MOVIE_POPULAR_URL } from '$mocks/data/movies/MOVIE_POPULAR_URL.ts';
import { MoviesPopularMappedMock } from '$mocks/data/movies/mapped/MoviesPopularMappedMock.ts';
import { MoviesPopularResponseMock } from '$mocks/data/movies/response/MoviesPopularResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { moviePopularQuery } from './moviePopularQuery.ts';

describeDiscoverListQuery({
  name: 'moviePopularQuery',
  query: moviePopularQuery,
  url: MOVIE_POPULAR_URL,
  response: MoviesPopularResponseMock,
  mapped: MoviesPopularMappedMock,
});
