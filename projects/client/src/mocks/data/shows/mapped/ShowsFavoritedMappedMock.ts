import type { FavoritedShow } from '$lib/requests/queries/shows/showFavoritedQuery.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

export const ShowsFavoritedMappedMock: FavoritedShow[] = [
  {
    userCount: 3180,
    ...ShowSiloMappedMock,
  },
  {
    userCount: 204,
    ...ShowDevsMappedMock,
  },
];
