import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { FOREIGN_LIST_CASE } from '$mocks/data/lists/FOREIGN_LIST_CASE.ts';
import { OFFICIAL_LIST_CASE } from '$mocks/data/lists/OFFICIAL_LIST_CASE.ts';
import { USER_WATCHLIST_URL } from '$mocks/data/users/USER_WATCHLIST_URL.ts';
import { WATCHLIST_PATH } from '$mocks/data/users/WATCHLIST_PATH.ts';
import { WATCHLIST_SEGMENTS } from '$mocks/data/users/WATCHLIST_SEGMENTS.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { describeListCacheEntries } from '$test/beds/query/describeListCacheEntries.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { renderSnapshot } from '$test/beds/query/renderSnapshot.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { movieListItem } from '$test/beds/request/movieListItem.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { serveHeaderlessPages } from '$test/beds/request/serveHeaderlessPages.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { idsOf } from '$test/beds/store/idsOf.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { describe, expect, it } from 'vitest';
import { listGenreCountQuery } from './listGenreCountQuery.ts';
import type { ListItemsType } from './listItemsQuery.ts';

const DRAMA = { filter: { genres: 'drama' } };

type CountParams = {
  list?: ListRef;
  type?: ListItemsType;
  filter?: { genres?: string };
};

const LISTS = [
  {
    ...FOREIGN_LIST_CASE,
    refetches: [`GET ${FOREIGN_LIST_CASE.itemsRead.path}/all/rank/asc`],
  },
  { ...OFFICIAL_LIST_CASE, refetches: [] },
  {
    name: 'the watchlist',
    list: undefined,
    itemsRead: { url: USER_WATCHLIST_URL, path: WATCHLIST_PATH },
    refetches: [],
  },
] as const;

function renderCount(params: CountParams) {
  return renderSnapshot(listGenreCountQuery(params), idsOf);
}

async function readCount(params: CountParams) {
  const { snapshot } = await renderCount(params);

  return readKnown(snapshot);
}

function requestCount(params: CountParams) {
  return captureRequests(() => readCount(params), {
    pathIncludes: '/watchlist/',
  });
}

describeListCacheEntries({
  name: 'listGenreCountQuery: cache entries',
  query: (list) => listGenreCountQuery({ list, ...DRAMA }),
});

describe('listGenreCountQuery', () => {
  it('should read on past a short page until an empty one', async () => {
    serveHeaderlessPages({
      url: USER_WATCHLIST_URL,
      pages: [[movieListItem(481)], [movieListItem(482)], []],
    });

    expect(await readCount(DRAMA)).toEqual([481, 482]);
  });

  // Under a genre filter, both page headers count the whole watchlist.
  it('should stop at an empty page whatever its page headers say', async () => {
    serveTwoPages({
      url: USER_WATCHLIST_URL,
      first: [movieListItem(481)],
      second: () => pagedResponse({ body: [], page: 2, pageCount: 9 }),
    });

    const requests = await captureRequests(async () => {
      expect(await readCount(DRAMA)).toEqual([481]);
    }, { pathIncludes: '/watchlist/' });

    expect(requests).toEqual([
      `GET ${WATCHLIST_PATH}/all/rank/asc`,
      `GET ${WATCHLIST_PATH}/all/rank/asc`,
    ]);
  });

  it.each(WATCHLIST_SEGMENTS)(
    'should ask for the %s of the genre by rank',
    async (type) => {
      // The read ends at the empty page after the only one with items.
      expect(await requestCount({ type, ...DRAMA })).toEqual([
        `GET ${WATCHLIST_PATH}/${type}/rank/asc`,
        `GET ${WATCHLIST_PATH}/${type}/rank/asc`,
      ]);
    },
  );

  it('should not be sent without a genre', async () => {
    const requests = await captureRequests(async () => {
      const { waitForLateRequests } = await renderCount({});

      await waitForLateRequests();
    }, { pathIncludes: '/watchlist/' });

    expect(requests).toEqual([]);
  });

  describe('invalidation', () => {
    it.each([
      InvalidateAction.Watchlisted('movie'),
      InvalidateAction.Watchlisted('show'),
      InvalidateAction.Watchlisted('season'),
      InvalidateAction.Watchlisted('episode'),
    ])('should refetch on %s', async (action) => {
      const invalidate = await observeInvalidation(() =>
        createTestBedInfiniteQuery(listGenreCountQuery(DRAMA))
      );

      expect(await invalidate(action)).toEqual([
        `GET ${WATCHLIST_PATH}/all/rank/asc`,
      ]);
    });

    it.each([
      InvalidateAction.MarkAsWatched('movie'),
      InvalidateAction.Favorited('show'),
    ])('should not refetch on %s', async (action) => {
      const invalidate = await observeInvalidation(() =>
        createTestBedInfiniteQuery(listGenreCountQuery(DRAMA))
      );

      expect(await invalidate(action)).toEqual([]);
    });
  });

  describe.each(LISTS)('$name', ({ list, itemsRead, refetches }) => {
    const { url, path } = itemsRead;

    it('should count its items of the genre by rank', async () => {
      serveHeaderlessPages({ url, pages: [[movieListItem(481)], []] });

      const requests = await captureRequests(async () => {
        expect(await readCount({ list, ...DRAMA })).toEqual([481]);
      }, { pathIncludes: path });

      expect(requests).toEqual([
        `GET ${path}/all/rank/asc`,
        `GET ${path}/all/rank/asc`,
      ]);
    });

    it('should ask for 250 items of the genre without extended info', async () => {
      const searches = recordSearches(url, []);

      await readCount({ list, ...DRAMA });

      // Every GET also carries the query's invalidation `marker`.
      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({
          genres: 'drama',
          limit: String(MAX_PAGE_LIMIT),
          page: '1',
        }),
      ]);
      expect(searches.map((search) => search.has('extended'))).toEqual([
        false,
      ]);
    });

    it('should refetch only a personal list when an item is listed', async () => {
      const invalidate = await observeInvalidation(() =>
        createTestBedInfiniteQuery(listGenreCountQuery({ list, ...DRAMA }))
      );

      expect(await invalidate(InvalidateAction.Listed)).toEqual(refetches);
    });
  });
});
