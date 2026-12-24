import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import type { TrendingSearchMovieResultResponse } from '@trakt/api';

export const SearchTrendingMoviesResponseMock:
  TrendingSearchMovieResultResponse[] = [
    {
      type: 'movie',
      id: MovieHereticResponseMock.ids.trakt,
      count: 4844,
      movie: MovieHereticResponseMock,
    },
    {
      type: 'movie',
      id: MovieMatrixResponseMock.ids.trakt,
      count: 1200,
      movie: MovieMatrixResponseMock,
    },
  ];
