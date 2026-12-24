import type { MediaSearchHit } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

export const SearchSiloMappedMock: MediaSearchHit[] = [
  { type: 'show', show: ShowSiloMappedMock },
];
