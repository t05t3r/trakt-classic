import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import type { SearchResultResponse } from '@trakt/api';

export const SearchSiloResponseMock: SearchResultResponse[] = [
  {
    type: 'show',
    score: 98,
    show: ShowSiloResponseMock,
  },
];
