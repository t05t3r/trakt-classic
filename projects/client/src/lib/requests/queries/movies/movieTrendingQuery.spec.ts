import { MOVIE_TRENDING_URL } from '$mocks/data/movies/MOVIE_TRENDING_URL.ts';
import { MOVIE_TRENDING_USER_COUNT } from '$mocks/data/movies/MOVIE_TRENDING_USER_COUNT.ts';
import { MoviesTrendingMappedMock } from '$mocks/data/movies/mapped/MoviesTrendingMappedMock.ts';
import { MoviesTrendingResponseMock } from '$mocks/data/movies/response/MoviesTrendingResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { movieTrendingQuery } from './movieTrendingQuery.ts';

describeDiscoverListQuery({
  name: 'movieTrendingQuery',
  query: movieTrendingQuery,
  url: MOVIE_TRENDING_URL,
  response: MoviesTrendingResponseMock,
  mapped: MoviesTrendingMappedMock,
  trendingUserCount: MOVIE_TRENDING_USER_COUNT,
});
