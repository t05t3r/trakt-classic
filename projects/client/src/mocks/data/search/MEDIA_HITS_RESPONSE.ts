import { SearchHereticResponseMock } from '$mocks/data/search/response/SearchHereticResponseMock.ts';
import { SearchSiloResponseMock } from '$mocks/data/search/response/SearchSiloResponseMock.ts';

export const MEDIA_HITS_RESPONSE = [
  ...SearchSiloResponseMock,
  ...SearchHereticResponseMock,
];
