import { lastMonthHistoryParams } from '$mocks/data/users/lastMonthHistoryParams.ts';
import { describeMalformedPlayQuery } from '$test/beds/query/describeMalformedPlayQuery.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { HISTORY_MOVIES_URL } from '$mocks/data/users/HISTORY_MOVIES_URL.ts';
import { MovieActivityHistoryResponseMock } from '$mocks/data/users/response/MovieActivityHistoryResponseMock.ts';
import { describe, expect, it } from 'vitest';
import { MovieActivityHistoryMappedMock } from '$mocks/data/users/mapped/MovieActivityHistoryMappedMock.ts';
import { movieActivityHistoryQuery } from './movieActivityHistoryQuery.ts';

describe('movieActivityHistoryQuery', () => {
  it('should query watched movies', async () => {
    const result = await readFetchedEntries(
      movieActivityHistoryQuery(lastMonthHistoryParams()),
    );

    expect(result).to.deep.equal(MovieActivityHistoryMappedMock);
  });
});

describeMalformedPlayQuery({
  name: 'movieActivityHistoryQuery',
  query: () => movieActivityHistoryQuery({ slug: 'me', limit: 10 }),
  url: HISTORY_MOVIES_URL,
  response: MovieActivityHistoryResponseMock,
});
