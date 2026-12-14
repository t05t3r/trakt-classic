import { SHOW_ANTICIPATED_URL } from '$mocks/data/shows/SHOW_ANTICIPATED_URL.ts';
import { ShowsAnticipatedMappedMock } from '$mocks/data/shows/mapped/ShowsAnticipatedMappedMock.ts';
import { ShowsAnticipatedResponseMock } from '$mocks/data/shows/response/ShowsAnticipatedResponseMock.ts';
import { describeDiscoverListQuery } from '$test/beds/query/describeDiscoverListQuery.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { describe, expect, it } from 'vitest';
import { showAnticipatedQuery } from './showAnticipatedQuery.ts';

describeDiscoverListQuery({
  name: 'showAnticipatedQuery',
  query: showAnticipatedQuery,
  url: SHOW_ANTICIPATED_URL,
  response: ShowsAnticipatedResponseMock,
  mapped: ShowsAnticipatedMappedMock,
});

describe('showAnticipatedQuery', () => {
  const readEntries = () => readFetchedEntries(showAnticipatedQuery());

  it('should read the list count as the score', async () => {
    const entries = await readEntries();

    expect(entries).toEqual([
      expect.objectContaining({ score: 127434 }),
      expect.objectContaining({ score: 12 }),
    ]);
  });

  it('should read the first air time as the release date', async () => {
    const entries = await readEntries();

    expect(entries).toEqual([
      expect.objectContaining({
        releaseDate: new Date('2023-05-05T01:00:00.000Z'),
      }),
      expect.objectContaining({
        releaseDate: new Date('2020-03-05T05:00:00.000Z'),
      }),
    ]);
  });
});
