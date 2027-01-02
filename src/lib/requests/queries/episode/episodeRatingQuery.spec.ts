import { SILO_EPISODE_PARAMS } from '$mocks/data/shows/SILO_EPISODE_PARAMS.ts';
import { EpisodeSiloRatingsMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloRatingsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { episodeRatingQuery } from './episodeRatingQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('episodeRatingQuery', () => {
  it('should query for episode summary', async () => {
    const result = await readFetchedData(
      episodeRatingQuery(SILO_EPISODE_PARAMS),
    );

    expect(result).to.deep.equal(EpisodeSiloRatingsMappedMock);
  });
});
