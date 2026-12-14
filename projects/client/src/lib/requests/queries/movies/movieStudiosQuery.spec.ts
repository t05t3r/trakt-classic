import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticStudiosMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticStudiosMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { movieStudiosQuery } from './movieStudiosQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('movieStudiosQuery', () => {
  it('should query studios for Heretic (2024)', async () => {
    const result = await readFetchedData(
      movieStudiosQuery({ slug: MovieHereticMappedMock.slug }),
    );

    expect(result).to.deep.equal(MovieHereticStudiosMappedMock);
  });
});
