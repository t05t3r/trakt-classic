import { MOVIE_ANTICIPATED_URL } from '$mocks/data/movies/MOVIE_ANTICIPATED_URL.ts';
import { MoviesAnticipatedMappedMock } from '$mocks/data/movies/mapped/MoviesAnticipatedMappedMock.ts';
import { MoviesAnticipatedResponseMock } from '$mocks/data/movies/response/MoviesAnticipatedResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { describe, expect, it } from 'vitest';
import { movieAnticipatedQuery } from './movieAnticipatedQuery.ts';

describeDiscoverListQuery({
  name: 'movieAnticipatedQuery',
  query: movieAnticipatedQuery,
  url: MOVIE_ANTICIPATED_URL,
  response: MoviesAnticipatedResponseMock,
  mapped: MoviesAnticipatedMappedMock,
});

describe('movieAnticipatedQuery', () => {
  const readEntries = () => readFetchedEntries(movieAnticipatedQuery());

  it('should read the list count as the score', async () => {
    const entries = await readEntries();

    expect(entries).toEqual([expect.objectContaining({ score: 127434 })]);
  });

  it('should read the release date as a calendar date', async () => {
    const entries = await readEntries();

    expect(entries).toEqual([
      expect.objectContaining({ releaseDate: new Date(2024, 10, 8) }),
    ]);
  });
});
