import type { MediaSearchHit } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { SearchHereticMappedMock } from '$mocks/data/search/mapped/SearchHereticMappedMock.ts';
import { MovieMatrixMappedMock } from '$mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';

export const SearchTrendingMoviesMappedMock: MediaSearchHit[] = [
  ...SearchHereticMappedMock,
  { type: 'movie', movie: MovieMatrixMappedMock },
];
