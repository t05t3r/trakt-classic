import { time } from '$lib/utils/timing/time.ts';
import { ActivityHistoryMappedMock } from '$mocks/data/users/mapped/ActivityHistoryMappedMock.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { ActivityHistoryResponseMock } from '$mocks/data/users/response/ActivityHistoryResponseMock.ts';
import { HISTORY_SEASONS_URL } from '$mocks/data/users/HISTORY_SEASONS_URL.ts';
import { HISTORY_URL } from '$mocks/data/users/HISTORY_URL.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import type { ActivityHistoryResponse } from '@trakt/api';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { describe, expect, it } from 'vitest';
import { activityHistoryQuery } from './activityHistoryQuery.ts';

const EPISODE_WITHOUT_SHOW: ActivityHistoryResponse = {
  id: 3,
  watched_at: '2025-01-31T23:12:41.000Z',
  action: 'watch',
  type: 'episode',
  episode: EpisodeSiloResponseMock,
  show: null,
};

const ROWS_WITHOUT_MEDIA: ActivityHistoryResponse[] = [
  {
    id: 4,
    watched_at: '2025-01-31T23:12:41.000Z',
    action: 'watch',
    type: 'movie',
  },
  {
    id: 5,
    watched_at: '2025-01-31T23:12:41.000Z',
    action: 'watch',
    type: 'episode',
    show: ShowSiloResponseMock,
  },
];

function serve(body: ActivityHistoryResponse[]) {
  servePaged({ url: HISTORY_URL, body });
}

function readHistory() {
  return readFetchedEntries(activityHistoryQuery({ slug: 'me', limit: 10 }));
}

describe('activityHistoryQuery', () => {
  it('should query watched episodes and movies', async () => {
    expect(await readHistory()).toEqual(ActivityHistoryMappedMock);
  });

  it('should skip a row without its movie or episode', async () => {
    serve([...ActivityHistoryResponseMock, ...ROWS_WITHOUT_MEDIA]);

    const entries = await readHistory();

    expect(entries?.map(({ id }) => id)).toEqual([1, 2]);
  });

  it('should skip an episode row without its show', async () => {
    serve([...ActivityHistoryResponseMock, EPISODE_WITHOUT_SHOW]);

    const entries = await readHistory();

    expect(entries?.map(({ id }) => id)).toEqual([1, 2]);
  });

  it("should read a season's plays from its typed route, with the same mapping", async () => {
    const seasonId = 456019;
    servePaged({
      url: `${HISTORY_SEASONS_URL}/${seasonId}`,
      body: ActivityHistoryResponseMock,
    });
    const read = () =>
      readFetchedEntries(
        activityHistoryQuery({ slug: 'me', limit: 10, seasonId }),
      );

    const requests = await captureRequests(
      async () => expect(await read()).toEqual(ActivityHistoryMappedMock),
      { pathIncludes: '/history' },
    );

    expect(requests).toEqual([`GET /users/me/history/seasons/${seasonId}`]);
  });

  it('should keep its data fresh for 15 minutes', () => {
    expect(activityHistoryQuery({ slug: 'me', limit: 10 }).staleTime).toBe(
      time.minutes(15),
    );
  });
});
