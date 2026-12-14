import { RecommendedMoviesMappedMock } from '$mocks/data/recommendations/mapped/RecommendedMoviesMappedMock.ts';
import { RecommendedMoviesResponseMock } from '$mocks/data/recommendations/response/RecommendedMoviesResponseMock.ts';
import { RECOMMENDED_MOVIES_URL } from '$mocks/data/recommendations/RECOMMENDED_MOVIES_URL.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { describeRecommendedQuery } from '$test/beds/query/describeRecommendedQuery.ts';
import { recommendedMoviesQuery } from './recommendedMoviesQuery.ts';

describeRecommendedQuery({
  name: 'recommendedMoviesQuery',
  media: { key: 'movie', summary: MovieHereticResponseMock },
  query: recommendedMoviesQuery,
  url: RECOMMENDED_MOVIES_URL,
  response: RecommendedMoviesResponseMock,
  mapped: RecommendedMoviesMappedMock,
});
