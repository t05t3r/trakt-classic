import { lastMonthHistoryParams } from '$mocks/data/users/lastMonthHistoryParams.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { describe, expect, it } from 'vitest';
import { ShowActivityHistoryMappedMock } from '$mocks/data/users/mapped/ShowActivityHistoryMappedMock.ts';
import { showActivityHistoryQuery } from './showActivityHistoryQuery.ts';

describe('showActivityHistoryQuery', () => {
  it('should query watched shows', async () => {
    const result = await readFetchedEntries(
      showActivityHistoryQuery(lastMonthHistoryParams()),
    );

    expect(result).to.deep.equal(ShowActivityHistoryMappedMock);
  });
});
