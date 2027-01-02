import { lastMonthHistoryParams } from '$mocks/data/users/lastMonthHistoryParams.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { describe, expect, it } from 'vitest';
import { EpisodeActivityHistoryMappedMock } from '$mocks/data/users/mapped/EpisodeActivityHistoryMappedMock.ts';
import { episodeActivityHistoryQuery } from './episodeActivityHistoryQuery.ts';

describe('episodeActivityHistoryQuery', () => {
  it('should query watched episodes', async () => {
    const result = await readFetchedEntries(
      episodeActivityHistoryQuery(lastMonthHistoryParams()),
    );

    expect(result).to.deep.equal(EpisodeActivityHistoryMappedMock);
  });
});
