import type { FavoritedEntry } from '$lib/requests/models/FavoritedEntry.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import type { WatchedInHistoryTarget } from '$lib/features/media-actions/isWatchedInHistory.ts';
import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { mediaFavoritesQuery } from '$lib/requests/queries/media/mediaFavoritesQuery.ts';
import { watchlistQuery } from '$lib/requests/queries/users/watchlistQuery.ts';
import { LIST_PAGE_SIZE } from '$lib/utils/LIST_PAGE_SIZE.ts';
import { WatchlistPreviewResponseMock } from '$mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { WatchedWatchlistResponseMock } from '$mocks/data/users/response/WatchedWatchlistResponseMock.ts';
import { USER_WATCHLIST_URL } from '$mocks/data/users/USER_WATCHLIST_URL.ts';
import { WATCHED_SHOWS_URL } from '$mocks/data/users/WATCHED_SHOWS_URL.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderReads } from '$test/beds/store/renderReads.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { mapToEntries } from '$test/beds/query/mapToEntries.ts';
import { map } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useWatchedCount } from './useWatchedCount.ts';

const PARAMS = { sortBy: 'rank', sortHow: 'asc' } as const;

const WATCHED_ROWS = WatchedWatchlistResponseMock;

const TWO_PAGE_COUNT = LIST_PAGE_SIZE + WATCHED_ROWS.length;

function listItemTarget(item: ListItem) {
  return toListItemCard(item).target;
}

function favoriteTarget({ item }: FavoritedEntry): WatchedInHistoryTarget {
  return 'episode' in item
    ? { type: 'show', id: item.id, episode: item.episode }
    : { type: 'movie', id: item.id };
}

function watchlistWatched(count: number) {
  return useWatchedCount({
    query: watchlistQuery,
    params: PARAMS,
    count,
    toTarget: listItemTarget,
  });
}

describe('store: useWatchedCount', () => {
  it("should count a single page's watched items over the count", async () => {
    // The mocked favourites are Heretic, watched, and Silo, one episode in.
    const { watched } = await renderSettledHistory(() => ({
      watched: useWatchedCount({
        query: mediaFavoritesQuery,
        params: { slug: 'me', ...PARAMS },
        count: 2,
        toTarget: favoriteTarget,
      }),
    }));

    expect(await readKnown(watched)).toEqual({
      watched: 1,
      count: 2,
    });
  });

  it("should read the grid's cached first page and fetch only the second", async () => {
    serveTwoPages({
      url: USER_WATCHLIST_URL,
      first: WatchlistPreviewResponseMock,
      second: WATCHED_ROWS,
    });
    const { grid, watched } = await renderSettledHistory(() => ({
      grid: useInfiniteQuery(watchlistQuery({ ...PARAMS, page: 1 })),
      watched: watchlistWatched(TWO_PAGE_COUNT),
    }));
    await readKnown(grid.pipe(map(mapToEntries)));

    const requests = await captureRequests(() => readKnown(watched), {
      pathIncludes: '/watchlist/',
    });

    // One GET, and only page 2 holds watched items.
    expect(requests).toEqual(['GET /users/me/watchlist/all/rank/asc']);
    expect(await readKnown(watched)).toEqual({
      watched: 2,
      count: TWO_PAGE_COUNT,
    });
  });

  it('should read an empty list as none watched without a request', async () => {
    const requests = await captureRequests(async () => {
      const { reads, waitForLateRequests } = await renderReads(() =>
        watchlistWatched(0)
      );
      await waitForLateRequests();

      expect(reads.at(0)).toEqual({
        watched: 0,
        count: 0,
      });
    }, { pathIncludes: '/watchlist/' });

    expect(requests).toEqual([]);
  });

  it('should read nothing until every page has landed', async () => {
    const second = holdResponse(() =>
      pagedResponse({ body: WATCHED_ROWS, page: 2, pageCount: 2 })
    );
    serveTwoPages({
      url: USER_WATCHLIST_URL,
      first: WatchlistPreviewResponseMock,
      second: second.answer,
    });
    const { watched } = await renderSettledHistory(() => ({
      watched: watchlistWatched(TWO_PAGE_COUNT),
    }));
    const reads = collectDistinctStates(watched);

    await second.requested;
    expect(reads).toEqual([undefined]);

    second.release();
    expect(await readKnown(watched)).toEqual({
      watched: 2,
      count: TWO_PAGE_COUNT,
    });
  });

  it('should read nothing until the history is known', async () => {
    const history = holdRequest({ method: 'get', url: WATCHED_SHOWS_URL });
    const { grid, watched } = await renderStore(() => ({
      grid: useInfiniteQuery(watchlistQuery({ ...PARAMS, page: 1 })),
      watched: watchlistWatched(WatchlistPreviewResponseMock.length),
    }));
    const reads = collectDistinctStates(watched);

    await history.requested;
    await readKnown(grid.pipe(map(mapToEntries)));
    expect(reads).toEqual([undefined]);

    history.release();
    expect(await readKnown(watched)).toEqual({
      watched: 0,
      count: WatchlistPreviewResponseMock.length,
    });
  });

  it('should read null once a page fails, the others landed', async () => {
    serveTwoPages({
      url: USER_WATCHLIST_URL,
      first: WatchlistPreviewResponseMock,
      second: notFound,
    });
    const { watched } = await renderSettledHistory(() => ({
      watched: watchlistWatched(TWO_PAGE_COUNT),
    }));

    expect(await readKnown(watched)).toBeNull();
  });

  it('should read null once the history fails', async () => {
    failOnce(WATCHED_MOVIES_URL);
    const { watched } = await renderStore(() => ({
      watched: watchlistWatched(WatchlistPreviewResponseMock.length),
    }));

    expect(await readKnown(watched)).toBeNull();
  });
});
