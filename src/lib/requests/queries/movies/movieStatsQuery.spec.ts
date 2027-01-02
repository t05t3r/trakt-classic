import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticStatsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticStatsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { movieStatsQuery } from './movieStatsQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('movieStatsQuery', () => {
  it('should query stats for Heretic (2024)', async () => {
    const result = await readFetchedData(
      movieStatsQuery({ slug: MovieHereticMappedMock.slug }),
    );

    expect(result).to.deep.equal(MovieHereticStatsMappedMock);
  });
});
