import { time } from '$lib/utils/timing/time.ts';
import { MOVIE_BOX_OFFICE_URL } from '$mocks/data/movies/MOVIE_BOX_OFFICE_URL.ts';
import { MoviesBoxOfficeMappedMock } from '$mocks/data/movies/mapped/MoviesBoxOfficeMappedMock.ts';
import { MoviesBoxOfficeResponseMock } from '$mocks/data/movies/response/MoviesBoxOfficeResponseMock.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { movieBoxOfficeQuery } from './movieBoxOfficeQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';

function readBoxOffice() {
  return readFetchedData(movieBoxOfficeQuery());
}

describe('movieBoxOfficeQuery', () => {
  it('should ask for the box office with the full summary and images', async () => {
    const searches = recordSearches(
      MOVIE_BOX_OFFICE_URL,
      MoviesBoxOfficeResponseMock,
    );

    await readBoxOffice();

    // Every GET also carries the query's invalidation `marker`.
    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      expect.objectContaining({ extended: 'full,images' }),
    ]);
  });

  it('should map the ten movies with their revenue', async () => {
    expect(await readBoxOffice()).toEqual(MoviesBoxOfficeMappedMock);
  });

  it('should map a movie without its revenue', async () => {
    recordSearches(MOVIE_BOX_OFFICE_URL, [{ movie: MovieHereticResponseMock }]);

    expect(await readBoxOffice()).toEqual([MovieHereticMappedMock]);
  });

  it('should keep its data fresh for 12 hours', () => {
    expect(movieBoxOfficeQuery().staleTime).toBe(time.hours(12));
  });
});
