import type { WatchedShow } from '$lib/requests/queries/shows/showWatchedQuery.ts';
import { ShowDevsMappedMock } from '$mocks/data/summary/shows/devs/ShowDevsMappedMock.ts';
import { ShowSiloMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloMappedMock.ts';

export const ShowsWatchedMappedMock: WatchedShow[] = [
  {
    watchers: 9034,
    plays: 51288,
    ...ShowSiloMappedMock,
  },
  {
    watchers: 488,
    plays: 2077,
    ...ShowDevsMappedMock,
  },
];
