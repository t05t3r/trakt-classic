import { ShowDevsResponseMock } from '$mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import type { TrendingSearchShowResultResponse } from '@trakt/api';

export const SearchTrendingShowsResponseMock:
  TrendingSearchShowResultResponse[] = [
    {
      type: 'show',
      id: ShowSiloResponseMock.ids.trakt,
      count: 1985,
      show: ShowSiloResponseMock,
    },
    {
      type: 'show',
      id: ShowDevsResponseMock.ids.trakt,
      count: 640,
      show: ShowDevsResponseMock,
    },
  ];
