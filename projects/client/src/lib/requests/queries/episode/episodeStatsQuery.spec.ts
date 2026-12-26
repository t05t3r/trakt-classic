import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { EpisodeSiloStatsMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloStatsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { episodeStatsQuery } from './episodeStatsQuery.ts';
import { describeDisabledQuery } from '$test/beds/query/describeDisabledQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('episodeStatsQuery', () => {
  it('should query for episode summary', async () => {
    const result = await readFetchedData(
      episodeStatsQuery(SILO_EPISODE_PARAMS),
    );

    expect(result).to.deep.equal(EpisodeSiloStatsMappedMock);
  });

  describeDisabledQuery({
    query: (enabled) => episodeStatsQuery({ ...SILO_EPISODE_PARAMS, enabled }),
    pathIncludes: '/stats',
    mapped: EpisodeSiloStatsMappedMock,
  });
});
