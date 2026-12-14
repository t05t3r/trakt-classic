import { MOVIE_FAVORITED_URL } from '$mocks/data/movies/MOVIE_FAVORITED_URL.ts';
import { MoviesFavoritedMappedMock } from '$mocks/data/movies/mapped/MoviesFavoritedMappedMock.ts';
import { MoviesFavoritedResponseMock } from '$mocks/data/movies/response/MoviesFavoritedResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { movieFavoritedQuery } from './movieFavoritedQuery.ts';

describeDiscoverListQuery({
  name: 'movieFavoritedQuery',
  query: movieFavoritedQuery,
  url: MOVIE_FAVORITED_URL,
  response: MoviesFavoritedResponseMock,
  mapped: MoviesFavoritedMappedMock,
  periodPath: (period) => `/movies/favorited/${period}`,
});
