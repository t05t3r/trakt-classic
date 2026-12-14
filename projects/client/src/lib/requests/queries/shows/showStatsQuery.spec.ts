import { ShowSiloStatsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloStatsMappedMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { showStatsQuery } from './showStatsQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('showStatsQuery', () => {
  it('should query stats for Silo (2023)', async () => {
    const result = await readFetchedData(
      showStatsQuery({ slug: ShowSiloResponseMock.ids.slug }),
    );

    expect(result).to.deep.equal(ShowSiloStatsMappedMock);
  });
});
