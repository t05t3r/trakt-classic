import type { MediaSearchHit } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';

export const SearchHereticMappedMock: MediaSearchHit[] = [
  { type: 'movie', movie: MovieHereticMappedMock },
];
