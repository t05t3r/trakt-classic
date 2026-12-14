import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { ShowDevsResponseMock } from '$mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { ShowSiloProgressResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloProgressResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import type { UpNextResponse } from '@trakt/api';

export const UpNextResponseMock: UpNextResponse[] = [
  {
    show: ShowSiloResponseMock,
    progress: {
      'aired': 20,
      'completed': 0,
      'last_watched_at': '2025-01-28T12:53:21.000Z',
      'reset_at': null,
      'stats': {
        'play_count': 11,
        'minutes_watched': 545,
        'minutes_left': 471,
      },
      'next_episode': EpisodeSiloResponseMock,
      'last_episode': ShowSiloProgressResponseMock.last_episode,
    },
  },
  // Watched to the end, so it has no next episode.
  {
    show: ShowDevsResponseMock,
    progress: {
      'aired': 8,
      'completed': 8,
      'last_watched_at': '2025-01-20T21:04:00.000Z',
      'reset_at': null,
      'next_episode': null,
      'last_episode': null,
    },
  },
];
