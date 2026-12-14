import { ShowDevsResponseMock } from '$mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import type { ShowWatchedResponse } from '@trakt/api';

export const ShowsWatchedResponseMock: ShowWatchedResponse[] = [
  {
    watcher_count: 9034,
    play_count: 51288,
    collected_count: 1402,
    collector_count: 610,
    show: ShowSiloResponseMock,
  },
  {
    watcher_count: 488,
    play_count: 2077,
    collected_count: 96,
    collector_count: 41,
    show: ShowDevsResponseMock,
  },
];
