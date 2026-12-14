import { ShowSiloRatingsMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloRatingsMappedMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { showRatingQuery } from './showRatingQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('showRatingQuery', () => {
  it('should query stats for Silo (2023)', async () => {
    const result = await readFetchedData(
      showRatingQuery({ slug: ShowSiloResponseMock.ids.slug }),
    );

    expect(result).to.deep.equal(ShowSiloRatingsMappedMock);
  });
});
