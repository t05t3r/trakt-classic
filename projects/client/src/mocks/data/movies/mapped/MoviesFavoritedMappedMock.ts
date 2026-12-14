import type { FavoritedMovie } from '$lib/requests/queries/movies/movieFavoritedQuery.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';

export const MoviesFavoritedMappedMock: FavoritedMovie[] = [
  {
    userCount: 2210,
    ...MovieHereticMappedMock,
  },
  {
    userCount: 95,
    ...MovieMatrixMappedMock,
  },
];
