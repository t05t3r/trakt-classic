import type { MediaSearchHit } from '$lib/requests/queries/search/searchMediaQuery.ts';
import { SearchSiloMappedMock } from '$mocks/data/search/mapped/SearchSiloMappedMock.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';

export const SearchTrendingShowsMappedMock: MediaSearchHit[] = [
  ...SearchSiloMappedMock,
  { type: 'show', show: ShowDevsMappedMock },
];
