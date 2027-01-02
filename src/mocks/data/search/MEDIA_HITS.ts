import { SearchHereticMappedMock } from '$mocks/data/search/mapped/SearchHereticMappedMock.ts';
import { SearchSiloMappedMock } from '$mocks/data/search/mapped/SearchSiloMappedMock.ts';

export const MEDIA_HITS = [
  ...SearchSiloMappedMock,
  ...SearchHereticMappedMock,
];
