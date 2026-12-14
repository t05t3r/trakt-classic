import { SILO_SEASON_PARAMS } from '$mocks/data/shows/SILO_SEASON_PARAMS.ts';
import { SeasonSiloStatsMappedMock } from '$mocks/data/summary/seasons/silo/mapped/SeasonSiloStatsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { showSeasonStatsQuery } from './showSeasonStatsQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('showSeasonStatsQuery', () => {
  it('should query the stats of Silo season 1', async () => {
    const result = await readFetchedData(
      showSeasonStatsQuery(SILO_SEASON_PARAMS),
    );

    expect(result).toEqual(SeasonSiloStatsMappedMock);
  });
});
