import { useInfiniteQuery } from '#lib/features/query/useQuery.ts';
import { watchlistQuery } from '#lib/requests/queries/users/watchlistQuery.ts';
import { LIST_PAGE_SIZE } from '#lib/utils/LIST_PAGE_SIZE.ts';
import { WatchlistPreviewResponseMock } from '#mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { WatchedWatchlistResponseMock } from '#mocks/data/users/response/WatchedWatchlistResponseMock.ts';
import { USER_WATCHLIST_URL } from '#mocks/data/users/USER_WATCHLIST_URL.ts';
import { mapToEntries } from '#test/beds/query/mapToEntries.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { holdResponse } from '#test/beds/request/holdResponse.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { serveTwoPages } from '#test/beds/request/serveTwoPages.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderReads } from '#test/beds/store/renderReads.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { map } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useListEntries } from './useListEntries.ts';

const PARAMS = { sortBy: 'rank', sortHow: 'asc' } as const;

const SECOND_PAGE = WatchedWatchlistResponseMock;
const TWO_PAGE_COUNT = LIST_PAGE_SIZE + SECOND_PAGE.length;
const TWO_PAGE_IDS = [...WatchlistPreviewResponseMock, ...SECOND_PAGE].map(({ id }) => id);

// The ids of the entries read, in order.
function watchlistIds(count: number) {
  return useListEntries({ query: watchlistQuery, params: PARAMS, count }).pipe(
    map((entries) => entries && entries.map(({ id }) => id)),
  );
}

describe('store: useListEntries', () => {
  it("should read the grid's cached first page and fetch only the second", async () => {
    serveTwoPages({
      url: USER_WATCHLIST_URL,
      first: WatchlistPreviewResponseMock,
      second: SECOND_PAGE,
    });
    const { grid, ids } = await renderStore(() => ({
      grid: useInfiniteQuery(watchlistQuery({ ...PARAMS, page: 1 })),
      ids: watchlistIds(TWO_PAGE_COUNT),
    }));
    await readKnown(grid.pipe(map(mapToEntries)));

    const requests = await captureRequests(() => readKnown(ids), {
      pathIncludes: '/watchlist/',
    });

    expect(requests).toEqual(['GET /users/me/watchlist/all/rank/asc']);
    expect(await readKnown(ids)).toEqual(TWO_PAGE_IDS);
  });

  it('should send no request for a list of no items', async () => {
    const requests = await captureRequests(
      async () => {
        const { waitForLateRequests } = await renderReads(() => watchlistIds(0));
        await waitForLateRequests();
      },
      { pathIncludes: '/watchlist/' },
    );

    expect(requests).toEqual([]);
  });

  it('should read nothing until every page has landed', async () => {
    const second = holdResponse(() => pagedResponse({ body: SECOND_PAGE, page: 2, pageCount: 2 }));
    serveTwoPages({
      url: USER_WATCHLIST_URL,
      first: WatchlistPreviewResponseMock,
      second: second.answer,
    });
    const { ids } = await renderStore(() => ({
      ids: watchlistIds(TWO_PAGE_COUNT),
    }));
    const reads = collectDistinctStates(ids);

    await second.requested;
    expect(reads).toEqual([undefined]);

    second.release();
    expect(await readKnown(ids)).toEqual(TWO_PAGE_IDS);
  });

  it('should read null once a page fails, the others landed', async () => {
    serveTwoPages({
      url: USER_WATCHLIST_URL,
      first: WatchlistPreviewResponseMock,
      second: notFound,
    });
    const { ids } = await renderStore(() => ({
      ids: watchlistIds(TWO_PAGE_COUNT),
    }));

    expect(await readKnown(ids)).toBeNull();
  });
});
