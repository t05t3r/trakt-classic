import { useQuery } from '#lib/features/query/useQuery.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { time } from '#lib/utils/timing/time.ts';
import { WatchlistPreviewMappedMock } from '#mocks/data/sync/mapped/WatchlistPreviewMappedMock.ts';
import { WatchlistPreviewResponseMock } from '#mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { SYNC_WATCHLIST_URL } from '#mocks/data/sync/SYNC_WATCHLIST_URL.ts';
import { WATCHLIST_REFETCH_ACTIONS } from '#mocks/data/sync/WATCHLIST_REFETCH_ACTIONS.ts';
import { observeInvalidation } from '#test/beds/query/observeInvalidation.ts';
import { readFetchedData } from '#test/beds/query/readFetchedData.ts';
import type { PagedResponseParams } from '#test/beds/request/pagedResponse.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { describe, expect, it } from 'vitest';
import { watchlistPreviewQuery } from './watchlistPreviewQuery.ts';

function serve(params: Omit<PagedResponseParams, 'body'> = {}) {
  servePaged({
    url: SYNC_WATCHLIST_URL,
    body: WatchlistPreviewResponseMock,
    ...params,
  });
}

function readPreview() {
  return readFetchedData(watchlistPreviewQuery());
}

describe('watchlistPreviewQuery', () => {
  it('should map every type of watchlist item, in the order they come', async () => {
    const preview = await readPreview();

    expect(preview?.entries).toEqual(WatchlistPreviewMappedMock);
    expect(preview?.entries.map(({ type }) => type)).toEqual([
      'movie',
      'movie',
      'show',
      'show',
      'season',
      'episode',
    ]);
  });

  it('should read the item count of the whole watchlist', async () => {
    serve({ pageCount: 7, itemCount: 121 });

    const preview = await readPreview();

    expect(preview?.itemCount).toBe(121);
  });

  it('should leave the item count unknown without its header', async () => {
    serve();

    const preview = await readPreview();

    expect(preview?.entries).toHaveLength(6);
    expect(preview?.itemCount).toBeUndefined();
  });

  it("should ask for the first 18 items in the viewer's own order, with their images", async () => {
    const searches = recordSearches(
      SYNC_WATCHLIST_URL,
      WatchlistPreviewResponseMock,
    );

    await readPreview();

    // Every GET also carries the query's invalidation `marker`.
    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      expect.objectContaining({
        extended: 'full,images',
        limit: '18',
        page: '1',
      }),
    ]);
  });

  describe('order', () => {
    it.each([
      { sortBy: 'added', sortHow: 'desc' },
      { sortBy: 'title', sortHow: 'asc' },
      { sortBy: 'imdb_rating', sortHow: 'desc' },
    ])(
      'should read the order its headers name, $sortBy $sortHow',
      async ({ sortBy, sortHow }) => {
        serve({ sortBy, sortHow });

        const preview = await readPreview();

        expect(preview?.order).toEqual({ by: sortBy, how: sortHow });
      },
    );

    it.each([
      { name: 'an absent key', headers: { sortHow: 'desc' } },
      {
        name: 'an ill-formed key',
        headers: { sortBy: 'added/desc', sortHow: 'desc' },
      },
    ])('should read $name as Rank ascending', async ({ headers }) => {
      serve(headers);

      const preview = await readPreview();

      expect(preview?.order).toEqual({ by: 'rank', how: 'asc' });
    });

    it.each([
      { name: 'no direction', headers: { sortBy: 'added' } },
      {
        name: 'an unknown direction',
        headers: { sortBy: 'added', sortHow: 'sideways' },
      },
    ])('should read a key with $name as ascending', async ({ headers }) => {
      serve(headers);

      const preview = await readPreview();

      expect(preview?.order).toEqual({ by: 'added', how: 'asc' });
    });
  });

  it('should keep its data fresh for 3 hours', () => {
    expect(watchlistPreviewQuery().staleTime).toBe(time.hours(3));
  });

  describe('invalidation', () => {
    it.each(WATCHLIST_REFETCH_ACTIONS)(
      'should refetch on %s',
      async (action) => {
        const invalidate = await observeInvalidation(() =>
          useQuery(watchlistPreviewQuery())
        );

        expect(await invalidate(action)).toEqual([
          'GET /sync/watchlist',
        ]);
      },
    );

    it.each([
      InvalidateAction.Drop('show'),
      InvalidateAction.Restore,
    ])('should not refetch on %s', async (action) => {
      const invalidate = await observeInvalidation(() =>
        useQuery(watchlistPreviewQuery())
      );

      expect(await invalidate(action)).toEqual([]);
    });
  });
});
