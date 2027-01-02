import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { WatchlistAllMappedMock } from '$mocks/data/sync/mapped/WatchlistAllMappedMock.ts';
import { WATCHLIST_REFETCH_ACTIONS } from '$mocks/data/sync/WATCHLIST_REFETCH_ACTIONS.ts';
import { WATCHLIST_URL } from '$mocks/data/sync/WATCHLIST_URL.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { currentUserWatchlistQuery } from './currentUserWatchlistQuery.ts';

describe('currentUserWatchlistQuery', () => {
  it('should request 250 items of every type, by rank, without extended info', async () => {
    const searches = recordSearches(WATCHLIST_URL, []);

    await readFetchedEntries(currentUserWatchlistQuery());

    expect(searches.map((search) => search.get('limit')))
      .toEqual([String(MAX_PAGE_LIMIT)]);
    expect(searches.map((search) => search.has('extended')))
      .toEqual([false]);
  });

  it('should map each item to its own type, trakt id and listed date', async () => {
    const result = await readFetchedEntries(currentUserWatchlistQuery());

    expect(result).toEqual(WatchlistAllMappedMock);
  });

  it.each(WATCHLIST_REFETCH_ACTIONS)('should refetch on %s', async (action) => {
    const invalidate = await observeInvalidation(() =>
      createTestBedInfiniteQuery(currentUserWatchlistQuery())
    );

    const requests = await invalidate(action);

    expect(requests).toEqual(['GET /sync/watchlist/all/rank/asc']);
  });

  it('should cache each start page apart', () => {
    expect(currentUserWatchlistQuery({ page: 2 }).queryKey)
      .not.toEqual(currentUserWatchlistQuery({ page: 1 }).queryKey);
  });
});
