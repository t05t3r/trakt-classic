import { ShowDevsResponseMock } from '$mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import type { ShowFavoritedResponse } from '@trakt/api';

export const ShowsFavoritedResponseMock: ShowFavoritedResponse[] = [
  {
    user_count: 3180,
    show: ShowSiloResponseMock,
  },
  {
    user_count: 204,
    show: ShowDevsResponseMock,
  },
];
