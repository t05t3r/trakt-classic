import { ShowSiloStudiosMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloStudiosMappedMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { showStudiosQuery } from './showStudiosQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('showStudiosQuery', () => {
  it('should query studios for Silo (2023)', async () => {
    const result = await readFetchedData(
      showStudiosQuery({ slug: ShowSiloResponseMock.ids.slug }),
    );

    expect(result).to.deep.equal(ShowSiloStudiosMappedMock);
  });
});
