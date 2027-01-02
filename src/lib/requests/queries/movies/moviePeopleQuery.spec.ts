import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticPeopleMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticPeopleMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { moviePeopleQuery } from './moviePeopleQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('moviePeopleQuery', () => {
  it('should query people for Heretic (2024)', async () => {
    const result = await readFetchedData(
      moviePeopleQuery({ slug: MovieHereticMappedMock.slug }),
    );

    expect(result).to.deep.equal(MovieHereticPeopleMappedMock);
  });
});
