import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticRatingsMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticRatingsMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { movieRatingQuery } from './movieRatingQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

describe('movieRatingQuery', () => {
  it('should query ratings for Heretic (2024)', async () => {
    const result = await readFetchedData(
      movieRatingQuery({ slug: MovieHereticMappedMock.slug }),
    );

    expect(result).to.deep.equal(MovieHereticRatingsMappedMock);
  });
});
