import { goto } from '$app/navigation';
import { useUser } from '#lib/features/auth/stores/useUser.ts';
import { DEFAULT_LIST_VALUES } from '#lib/features/lists/_internal/DEFAULT_LIST_VALUES.ts';
import {
  LIST_TYPES,
  type ListDisplayType,
} from '#lib/features/lists/LIST_TYPES.ts';
import { useBuiltInListRows } from '#lib/features/lists/stores/useBuiltInListRows.ts';
import { useListParams } from '#lib/features/lists/stores/useListParams.ts';
import { useInvalidator } from '#lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { MAX_PAGE_LIMIT } from '#lib/requests/MAX_PAGE_LIMIT.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { LIST_PAGE_SIZE } from '#lib/utils/LIST_PAGE_SIZE.ts';
import { HIDES_WATCHED } from '#mocks/data/filters/HIDES_WATCHED.ts';
import { FOREIGN_LIST_CASE } from '#mocks/data/lists/FOREIGN_LIST_CASE.ts';
import { OFFICIAL_LIST } from '#mocks/data/lists/OFFICIAL_LIST.ts';
import { OFFICIAL_LIST_CASE } from '#mocks/data/lists/OFFICIAL_LIST_CASE.ts';
import { OFFICIAL_LIST_ITEMS_URL } from '#mocks/data/lists/OFFICIAL_LIST_ITEMS_URL.ts';
import { OFFICIAL_LIST_PAGE_PATH } from '#mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { OfficialListItemsResponseMock } from '#mocks/data/lists/response/OfficialListItemsResponseMock.ts';
import { HERETIC } from '#mocks/data/media-actions/HERETIC.ts';
import { ShowDevsResponseMock } from '#mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { WatchlistPreviewMappedMock } from '#mocks/data/sync/mapped/WatchlistPreviewMappedMock.ts';
import { WatchlistPreviewResponseMock } from '#mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { WATCHLIST_MOVIE_ROW } from '#mocks/data/sync/WATCHLIST_MOVIE_ROW.ts';
import { WATCHLIST_SEASON_ROW } from '#mocks/data/sync/WATCHLIST_SEASON_ROW.ts';
import { DROPPED_AT } from '#mocks/data/users/DROPPED_AT.ts';
import { PartlyWatchedWatchlistResponseMock } from '#mocks/data/users/response/PartlyWatchedWatchlistResponseMock.ts';
import { WatchedWatchlistResponseMock } from '#mocks/data/users/response/WatchedWatchlistResponseMock.ts';
import { USER_WATCHLIST_URL } from '#mocks/data/users/USER_WATCHLIST_URL.ts';
import { WATCHED_MOVIES_URL } from '#mocks/data/users/WATCHED_MOVIES_URL.ts';
import { WATCHLIST_PATH } from '#mocks/data/users/WATCHLIST_PATH.ts';
import { FAVORITES_PATH } from '#mocks/data/users/FAVORITES_PATH.ts';
import { FAVORITES_READ_URL } from '#mocks/data/users/FAVORITES_READ_URL.ts';
import { FavoritedMediaResponseMock } from '#mocks/data/users/response/FavoritedMediaResponseMock.ts';
import { RATED_MOVIES_URL } from '#mocks/data/users/RATED_MOVIES_URL.ts';
import { USER_FAVORITES_URL } from '#mocks/data/users/USER_FAVORITES_URL.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { server } from '#mocks/server.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { itemOfType } from '#test/beds/dashboard/itemOfType.ts';
import { kindsOf } from '#test/beds/query/kindsOf.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { requestsLanded } from '#test/beds/request/fetchWatch.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { expectWholeRead } from '#test/beds/request/expectWholeRead.ts';
import { holdResponse } from '#test/beds/request/holdResponse.ts';
import { movieListItem } from '#test/beds/request/movieListItem.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { pageIds } from '#test/beds/request/pageIds.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { serveTwoPages } from '#test/beds/request/serveTwoPages.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { fakeReadGrace } from '#test/beds/store/fakeReadGrace.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { readingOf } from '#test/beds/store/readingOf.ts';
import { renderSettledHistory } from '#test/beds/store/renderSettledHistory.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { statusOf } from '#test/beds/store/statusOf.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { waitFor } from '@testing-library/svelte';
import { http, type JsonBodyType } from 'msw';
import { BehaviorSubject, map, type Observable, of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import {
  type ListItems,
  type ListItemsValues,
  useListItems,
} from './useListItems.ts';
import { toRequestLabel } from '#mocks/toRequestLabel.ts';

type ListValues = ListItemsValues<(typeof LIST_TYPES.list)[number]>;
type ItemsList = Parameters<typeof useListItems>[0]['list'];
type Reading = ListItems['reading'] extends Observable<infer R> ? R : never;

const [WATCHED_MOVIE_ROW, WATCHED_SHOW_ROW] = WatchedWatchlistResponseMock;
const DEVS_EPISODE_ROW = {
  ...assertDefined(
    WatchlistPreviewResponseMock.find((row) => row.type === 'episode'),
  ),
  show: ShowDevsResponseMock,
};

function itemsStore(values: Partial<ListValues> = {}) {
  return () => ({
    ...useListItems({
      list: 'watchlist',
      params: useListParams({ types: LIST_TYPES.watchlist }),
      values: { ...DEFAULT_LIST_VALUES, ...values },
    }),
    ...useInvalidator(),
    dropped: useUser().dropped,
    waitForLateRequests: useWaitForLateRequests(),
  });
}

type ItemsOf<T extends ListDisplayType = ListDisplayType> = {
  list: ItemsList;
  types: ReadonlyArray<T>;
  totalRuntime?: Observable<number | null | undefined>;
};

const FAVORITES: ItemsOf<(typeof LIST_TYPES.favorites)[number]> = {
  list: 'favorites',
  types: LIST_TYPES.favorites,
};

function renderList<T extends ListDisplayType>(
  { list, types, totalRuntime }: ItemsOf<T>,
  values: Partial<ListItemsValues<NoInfer<T>>> = {},
) {
  return renderSettledHistory(() => ({
    ...useListItems({
      list,
      params: useListParams({ types }),
      values: { ...DEFAULT_LIST_VALUES, ...values },
      totalRuntime,
    }),
    waitForLateRequests: useWaitForLateRequests(),
  }));
}

// The grid's reading beside the watched count over `count` items.
function renderShare(
  { list, types, count }: ItemsOf & { count: number },
  values: Partial<ListValues> = {},
) {
  return renderSettledHistory(() => {
    const items = useListItems({
      list,
      params: useListParams({ types }),
      values: { ...DEFAULT_LIST_VALUES, ...values },
    });

    return {
      reading: items.reading,
      watched: items.watched(count),
      waitForLateRequests: useWaitForLateRequests(),
    };
  });
}

function renderItems(values: Partial<ListValues> = {}) {
  return renderSettledHistory(itemsStore(values));
}

// Renders before the history is known, so a spec can watch it land.
function renderCold(values: Partial<ListValues> = {}) {
  return renderStore(itemsStore(values));
}

function serveWatchlist(body: JsonBodyType) {
  servePaged({ url: USER_WATCHLIST_URL, body });
}

// The count read's answer: `count` items, under headers it ignores.
function countResponse(count: number) {
  return pagedResponse({
    body: Array.from({ length: count }, (_, index) => movieListItem(index + 1)),
    pageCount: 9,
    itemCount: 999,
  });
}

// The whole count read in one page, then the empty page that ends it.
function countOf(count: number) {
  return (page: string | null) => countResponse(page === '1' ? count : 0);
}

type GenreAnswers = {
  // The watchlist's when omitted.
  url?: string;
  grid: () => Response | Promise<Response>;
  // Given the page the count read asks for.
  count: (page: string | null) => Response | Promise<Response>;
};

// The count read asks for the most a page holds; the grid asks for one page.
function serveGenre({ url = USER_WATCHLIST_URL, grid, count }: GenreAnswers) {
  server.use(
    http.get(url, ({ request }) => {
      const search = new URL(request.url).searchParams;
      return search.get('limit') === String(MAX_PAGE_LIMIT)
        ? count(search.get('page'))
        : grid();
    }),
  );
}

function genreGrid() {
  return pagedResponse({
    body: WatchlistPreviewResponseMock,
    pageCount: 9,
    itemCount: 999,
  });
}

// The reading once the page has landed, its runtimes summed.
function landedReading(reading: Observable<Reading>) {
  return readKnown(
    reading.pipe(
      map((current) => current.minutes === undefined ? undefined : current),
    ),
  );
}

function readyRows(reading: Observable<Reading>) {
  return nextOf(statusOf(reading), 'ready').then((ready) => ready.data);
}

// Each reading's status kind or, once ready, the titles it shows, a faded one marked.
function shownOf(reading: Observable<Reading>) {
  return collectDistinctStates(
    statusOf(reading).pipe(
      map((status) =>
        status.kind !== 'ready' ? status.kind : status.data
          .map(({ card, isFaded }) =>
            isFaded ? `${card.posterTitle} (faded)` : card.posterTitle
          )
          .join(', ')
      ),
    ),
  );
}

const LISTS = [
  {
    name: 'the watchlist',
    list: 'watchlist',
    types: LIST_TYPES.watchlist,
    pagePath: WATCHLIST_PATH,
    itemsRead: {
      url: USER_WATCHLIST_URL,
      path: WATCHLIST_PATH,
      entries: WatchlistPreviewMappedMock,
    },
    titles: [
      'The Batman',
      'Se7en',
      'Slow Horses',
      'Shōgun',
      'Silo',
      'House of the Dragon',
    ],
  },
  {
    ...FOREIGN_LIST_CASE,
    types: LIST_TYPES.list,
    titles: ['Heretic', 'Silo'],
  },
  {
    ...OFFICIAL_LIST_CASE,
    types: LIST_TYPES.list,
    titles: ['Heretic', 'Silo', 'The Matrix'],
  },
] as const;

const FILTERED = [
  { filter: 'hide', values: HIDES_WATCHED, shown: 'Se7en' },
  {
    filter: 'fade',
    values: {},
    shown: 'Heretic (faded), Devs (faded), Se7en',
  },
] as const;

describe('store: useListItems', () => {
  describe('watched filter', () => {
    it('should fade the watched rows under fade', async () => {
      openAt(`${WATCHLIST_PATH}?fade=watched`);
      serveWatchlist(PartlyWatchedWatchlistResponseMock);
      const { reading } = await renderItems();

      const rows = await readyRows(reading);

      expect(rows.map((row) => row.isFaded)).toEqual([true, true, false]);
    });

    it('should leave every row unfaded without a filter', async () => {
      openAt(WATCHLIST_PATH);
      serveWatchlist(PartlyWatchedWatchlistResponseMock);
      const { reading } = await renderItems();

      const rows = await readyRows(reading);

      expect(rows.map((row) => row.isFaded)).toEqual([false, false, false]);
    });

    it('should drop the watched rows under hide, from the count too', async () => {
      openAt(`${WATCHLIST_PATH}?hide=watched`);
      servePaged({
        url: USER_WATCHLIST_URL,
        body: PartlyWatchedWatchlistResponseMock,
        itemCount: 3,
      });
      const { reading } = await renderItems(HIDES_WATCHED);

      const rows = await readyRows(reading);

      expect(rows.map((row) => row.card.posterTitle)).toEqual(['Se7en']);
      expect(await readingOf(reading, 'itemCount')).toBe(1);
    });

    it.each(FILTERED)(
      'should show no watched card under $filter before the history lands',
      async ({ filter, values, shown }) => {
        openAt(`${WATCHLIST_PATH}?${filter}=watched`);
        serveWatchlist(PartlyWatchedWatchlistResponseMock);
        const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
        const { reading } = await renderCold(values);
        const states = shownOf(reading);

        // The cover lands with the list, before the eye can judge it.
        await readingOf(reading, 'cover');
        await history.requested;
        history.release();
        await readyRows(reading);

        expect(states).toEqual(['loading', shown]);
      },
    );

    it.each(FILTERED)(
      'should keep the filter under $filter while a watch refetches the history',
      async ({ filter, values, shown }) => {
        openAt(`${WATCHLIST_PATH}?${filter}=watched`);
        serveWatchlist(PartlyWatchedWatchlistResponseMock);
        const { reading, invalidate } = await renderItems(values);
        await readyRows(reading);
        const states = shownOf(reading);
        const refetch = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });

        const invalidation = invalidate(
          InvalidateAction.MarkAsWatched('movie'),
        );
        await refetch.requested;
        refetch.release();
        await invalidation;

        expect(states).toEqual([shown]);
      },
    );

    it.each(FILTERED)(
      'should read a failed history read under $filter as error, and retry it',
      async ({ filter, values, shown }) => {
        openAt(`${WATCHLIST_PATH}?${filter}=watched`);
        serveWatchlist(PartlyWatchedWatchlistResponseMock);
        failOnce(WATCHED_MOVIES_URL);
        const { reading } = await renderCold(values);
        const states = shownOf(reading);

        const failed = await nextOf(statusOf(reading), 'error');
        failed.retry();
        await readyRows(reading);

        expect(states).toEqual(['loading', 'error', 'loading', shown]);
      },
    );

    it('should read a view that hide empties as empty and emptied by hide, not as filtered', async () => {
      openAt(`${WATCHLIST_PATH}?hide=watched`);
      serveWatchlist([WATCHED_MOVIE_ROW]);
      const { reading } = await renderItems(HIDES_WATCHED);
      const readings = collectStates(reading);

      await nextOf(statusOf(reading), 'empty');

      expect(readings.at(-1)).toMatchObject({
        isEmptiedByHide: true,
        isFiltered: false,
      });
    });

    it.each(
      [
        { filter: 'fade', hidden: {}, faded: [false, true, false] },
        {
          filter: 'hide',
          hidden: { dropped: 'hide' },
          faded: [false, false],
        },
      ] as const,
    )(
      'should $filter a dropped show',
      async ({ filter, hidden, faded }) => {
        openAt(`${WATCHLIST_PATH}?${filter}=dropped`);
        serveWatchlist(PartlyWatchedWatchlistResponseMock);
        const { reading } = await renderCold({ hidden });

        const rows = await readyRows(reading);

        expect(rows.map((row) => row.isFaded)).toEqual(faded);
      },
    );
  });

  describe('filtered', () => {
    it.each(
      [
        { values: {}, isFiltered: false },
        { values: { type: 'movie' }, isFiltered: true },
        { values: { genre: 'drama' }, isFiltered: true },
        { values: { term: 'silo' }, isFiltered: true },
        { values: HIDES_WATCHED, isFiltered: false },
      ] as const,
    )(
      'should read $values as filtered: $isFiltered',
      async ({ values, isFiltered }) => {
        openAt(WATCHLIST_PATH);
        const { reading } = await renderItems(values);

        expect(await readingOf(reading, 'isFiltered')).toBe(isFiltered);
      },
    );
  });

  describe('dropped', () => {
    it("should carry a dropped show's date on its own row", async () => {
      openAt(WATCHLIST_PATH);
      serveWatchlist([WATCHED_SHOW_ROW, DEVS_EPISODE_ROW]);
      const { reading, dropped } = await renderItems();
      await readKnown(dropped);

      const rows = await readyRows(reading);

      expect(rows.map((row) => row.droppedAt)).toEqual([
        DROPPED_AT,
        undefined,
      ]);
    });
  });

  describe('counts', () => {
    it('should read a failed count read under a genre filter as error, and land the page and its counts on Retry', async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama`);
      const countRead = holdResponse(notFound);
      serveGenre({ grid: genreGrid, count: countRead.answer });
      const { reading } = await renderItems({ genre: 'drama' });
      await readyRows(reading);
      countRead.release();

      const failed = await nextOf(statusOf(reading), 'error');
      const kinds = kindsOf(statusOf(reading));
      serveGenre({ grid: genreGrid, count: countOf(121) });
      failed.retry();
      const rows = await readyRows(reading);

      expect(rows).toHaveLength(WatchlistPreviewResponseMock.length);
      expect(await readingOf(reading, 'itemCount')).toBe(121);
      expect(kinds).toEqual(['error', 'ready']);
    });

    it('should read a count read that fails before its page lands as error, and as loading on Retry until the page lands', async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama`);
      const grid = holdResponse(genreGrid);
      serveGenre({ grid: grid.answer, count: notFound });
      const { reading } = await renderItems({ genre: 'drama' });

      const failed = await nextOf(statusOf(reading), 'error');
      const kinds = kindsOf(statusOf(reading));
      serveGenre({ grid: grid.answer, count: countOf(121) });
      failed.retry();
      expect(await readingOf(reading, 'itemCount')).toBe(121);
      expect(kinds).toEqual(['error', 'loading']);

      grid.release();
      expect(await readyRows(reading)).toHaveLength(
        WatchlistPreviewResponseMock.length,
      );
      expect(kinds).toEqual(['error', 'loading', 'ready']);
    });

    it('should read a failed later page of the count read under a genre filter as error, and retry it', async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama`);
      serveGenre({
        grid: genreGrid,
        count: (page) =>
          page === '2' ? notFound() : countResponse(MAX_PAGE_LIMIT),
      });
      const { reading } = await renderItems({ genre: 'drama' });

      const failed = await nextOf(statusOf(reading), 'error');
      const itemCounts = collectDistinctStates(
        reading.pipe(map(({ itemCount }) => itemCount)),
      );
      serveGenre({ grid: genreGrid, count: countOf(121) });
      failed.retry();

      await waitFor(() => expect(itemCounts.at(-1)).toBe(121));
    });

    it("should sum the page's runtimes and take its first item's fanart", async () => {
      openAt(WATCHLIST_PATH);
      const { reading } = await renderItems();

      // 177 + 127 for the movies, 1576 + 599 for the shows, 545 for the season, 66 for the episode.
      expect(await readingOf(reading, 'minutes')).toBe(3090);
      expect(await readingOf(reading, 'cover')).toBe(
        itemOfType('movie').entry.cover.url.full,
      );
    });
  });

  describe("the List's runtime", () => {
    const OFFICIAL = { list: OFFICIAL_LIST, types: LIST_TYPES.list } as const;

    const WATCHLIST_REQUEST = `GET ${WATCHLIST_PATH}/all/rank/asc`;

    const serveWatchlistPages = (
      page: Partial<Parameters<typeof serveTwoPages>[0]>,
    ) =>
      serveTwoPages({
        url: USER_WATCHLIST_URL,
        first: WatchlistPreviewResponseMock,
        second: WatchlistPreviewResponseMock,
        ...page,
      });

    it("should read the List's runtime from the total it is given", async () => {
      openAt(OFFICIAL_LIST_PAGE_PATH);
      const { reading } = await renderList({
        ...OFFICIAL,
        totalRuntime: of(11768),
      });

      expect(await readingOf(reading, 'listMinutes')).toBe(11768);
    });

    it("should follow the List's runtime as its total changes", async () => {
      openAt(OFFICIAL_LIST_PAGE_PATH);
      const total = new BehaviorSubject<number | null | undefined>(11768);
      const { reading } = await renderList({
        ...OFFICIAL,
        totalRuntime: total,
      });
      const listMinutes = collectDistinctStates(
        reading.pipe(map((read) => read.listMinutes)),
      );
      expect(await readingOf(reading, 'listMinutes')).toBe(11768);

      total.next(11600);

      expect(listMinutes.at(-1)).toBe(11600);
    });

    it("should read nothing new when the List's total comes again unchanged", async () => {
      openAt(OFFICIAL_LIST_PAGE_PATH);
      const total = new BehaviorSubject<number | null | undefined>(11768);
      const { reading } = await renderList({
        ...OFFICIAL,
        totalRuntime: total,
      });
      await landedReading(reading);
      await requestsLanded();
      const reads = collectStates(reading);
      const before = reads.length;

      total.next(11768);
      await waitNegativeClaim();

      expect(reads).toHaveLength(before);
    });

    it("should read the List's runtime from page 1's header without a total", async () => {
      openAt(WATCHLIST_PATH);
      servePaged({
        url: USER_WATCHLIST_URL,
        body: WatchlistPreviewResponseMock,
        listTotalRuntime: 13168,
      });
      const { reading } = await renderItems();

      expect(await readingOf(reading, 'listMinutes')).toBe(13168);
    });

    it('should read the total that page 1 alone carries on a later page, requesting page 1 once', async () => {
      openAt(`${WATCHLIST_PATH}?page=2`);
      serveWatchlistPages({ listTotalRuntime: 13168 });

      const requests = await captureRequests(async () => {
        const { reading, waitForLateRequests } = await renderItems({ page: 2 });

        expect(await readingOf(reading, 'listMinutes')).toBe(13168);
        await readyRows(reading);
        await waitForLateRequests();
      }, { pathIncludes: WATCHLIST_PATH });

      // The open page's and page 1's.
      expect(requests).toEqual([WATCHLIST_REQUEST, WATCHLIST_REQUEST]);
    });

    it('should read the total on a later page from a fresh page 1 with no request for it', async () => {
      openAt(`${WATCHLIST_PATH}?page=2`);
      serveWatchlistPages({ listTotalRuntime: 13168 });
      const { firstPage, laterPage, waitForLateRequests } = await renderStore(
        () => ({
          firstPage: itemsStore()().reading,
          laterPage: itemsStore({ page: 2 })().reading,
          waitForLateRequests: useWaitForLateRequests(),
        }),
      );
      await readyRows(firstPage);

      const requests = await captureRequests(async () => {
        expect(await readingOf(laterPage, 'listMinutes')).toBe(13168);
        await readyRows(laterPage);
        await waitForLateRequests();
      }, { pathIncludes: WATCHLIST_PATH });

      expect(requests).toEqual([WATCHLIST_REQUEST]);
    });

    it('should read page 1 again on a later page once a write invalidates the watchlist, and show the new total', async () => {
      openAt(`${WATCHLIST_PATH}?page=2`);
      serveWatchlistPages({ listTotalRuntime: 13168 });
      const { reading, invalidate } = await renderItems({ page: 2 });
      const listMinutes = collectDistinctStates(
        reading.pipe(map((read) => read.listMinutes)),
      );
      await waitFor(() => expect(listMinutes.at(-1)).toBe(13168));
      serveWatchlistPages({ listTotalRuntime: 13000 });

      await invalidate(InvalidateAction.Watchlisted('movie'));

      await waitFor(() => expect(listMinutes.at(-1)).toBe(13000));
      expect(listMinutes).toEqual([undefined, 13168, 13000]);
    });

    it('should read the total as not known on a landed later page while page 1 is on its way', async () => {
      openAt(`${WATCHLIST_PATH}?page=2`);
      const firstPage = holdResponse(() =>
        pagedResponse({
          body: WatchlistPreviewResponseMock,
          pageCount: 2,
          listTotalRuntime: 13168,
        })
      );
      serveWatchlistPages({ first: firstPage.answer });
      const { reading } = await renderItems({ page: 2 });
      const listMinutes = collectDistinctStates(
        reading.pipe(map((read) => read.listMinutes)),
      );

      await firstPage.requested;
      expect((await landedReading(reading)).listMinutes).toBeUndefined();
      firstPage.release();

      await waitFor(() => expect(listMinutes.at(-1)).toBe(13168));
      expect(listMinutes).toEqual([undefined, 13168]);
    });

    it.each([
      { when: 'lands without a header', first: WatchlistPreviewResponseMock },
      { when: 'fails', first: notFound },
    ])(
      'should read no List runtime on a later page once page 1 $when',
      async ({ first }) => {
        openAt(`${WATCHLIST_PATH}?page=2`);
        serveWatchlistPages({ first });
        const { reading } = await renderItems({ page: 2 });

        expect(await readingOf(reading, 'listMinutes')).toBeNull();
        expect(await readyRows(reading)).toHaveLength(
          WatchlistPreviewResponseMock.length,
        );
      },
    );

    it('should read no page 1 for a total it is given', async () => {
      openAt(`${OFFICIAL_LIST_PAGE_PATH}?page=2`);
      serveTwoPages({
        url: OFFICIAL_LIST_ITEMS_URL,
        first: [],
        second: OfficialListItemsResponseMock,
        listTotalRuntime: 999,
      });

      const requests = await captureRequests(async () => {
        const { reading, waitForLateRequests } = await renderList(
          { ...OFFICIAL, totalRuntime: of(11768) },
          { page: 2 },
        );

        expect((await landedReading(reading)).listMinutes).toBe(11768);
        expect(await readyRows(reading)).toHaveLength(
          OfficialListItemsResponseMock.length,
        );
        await waitForLateRequests();
      }, { pathIncludes: OFFICIAL_LIST_CASE.itemsRead.path });

      expect(requests).toEqual([
        `GET ${OFFICIAL_LIST_CASE.itemsRead.path}/all/rank/asc`,
      ]);
    });

    it.each(
      [
        { by: 'a type', values: { type: 'movie' }, gridReads: 1 },
        { by: 'a genre', values: { genre: 'drama' }, gridReads: 1 },
        // The whole read takes the grid's place.
        { by: 'a Hide', values: HIDES_WATCHED, gridReads: 0 },
      ] as const,
    )(
      'should read no page 1 for the total under $by',
      async ({ values, gridReads }) => {
        openAt(`${WATCHLIST_PATH}?page=2`);
        const grid = vi.fn(genreGrid);
        serveGenre({ grid, count: countOf(121) });
        const { reading, waitForLateRequests } = await renderItems({
          ...values,
          page: 2,
        });

        await landedReading(reading);
        await waitForLateRequests();

        expect(grid).toHaveBeenCalledTimes(gridReads);
      },
    );

    it.each([undefined, null])(
      "should read no List runtime, nor the page's header, when the total it is given is %s",
      async (total) => {
        openAt(OFFICIAL_LIST_PAGE_PATH);
        servePaged({
          url: OFFICIAL_LIST_ITEMS_URL,
          body: OfficialListItemsResponseMock,
          listTotalRuntime: 999,
        });
        const { reading } = await renderList({
          ...OFFICIAL,
          totalRuntime: of(total),
        });

        expect((await landedReading(reading)).listMinutes).toBeNull();
      },
    );

    it("should prefer the total it is given over the page's header", async () => {
      openAt(OFFICIAL_LIST_PAGE_PATH);
      servePaged({
        url: OFFICIAL_LIST_ITEMS_URL,
        body: OfficialListItemsResponseMock,
        listTotalRuntime: 999,
      });
      const { reading } = await renderList({
        ...OFFICIAL,
        totalRuntime: of(11768),
      });

      expect(await readingOf(reading, 'listMinutes')).toBe(11768);
    });

    it('should read no List runtime under a type', async () => {
      openAt(OFFICIAL_LIST_PAGE_PATH);
      const { reading } = await renderList(
        { ...OFFICIAL, totalRuntime: of(11768) },
        { type: 'movie' },
      );

      expect((await landedReading(reading)).listMinutes).toBeNull();
    });

    it('should read no List runtime under a genre', async () => {
      openAt(OFFICIAL_LIST_PAGE_PATH);
      serveGenre({
        url: OFFICIAL_LIST_ITEMS_URL,
        grid: () => pagedResponse({ body: OfficialListItemsResponseMock }),
        count: countOf(3),
      });
      const { reading } = await renderList(
        { ...OFFICIAL, totalRuntime: of(11768) },
        { genre: 'drama' },
      );

      expect((await landedReading(reading)).listMinutes).toBeNull();
    });

    it("should sum to 0 when hide leaves none of the favourites' page, not read its total", async () => {
      openAt(`${FAVORITES_PATH}?hide=watched`);
      servePaged({
        url: USER_FAVORITES_URL,
        body: [WATCHED_MOVIE_ROW],
        listTotalRuntime: 111,
      });
      const { reading } = await renderList(FAVORITES, HIDES_WATCHED);

      await nextOf(statusOf(reading), 'empty');

      expect(await landedReading(reading)).toMatchObject({
        listMinutes: 0,
        itemCount: 0,
      });
    });

    it("should sum what hide leaves of the favourites' page, not read its total", async () => {
      openAt(`${FAVORITES_PATH}?hide=watched`);
      servePaged({
        url: USER_FAVORITES_URL,
        body: FavoritedMediaResponseMock,
        listTotalRuntime: 5000,
      });
      const { reading } = await renderList(FAVORITES, HIDES_WATCHED);

      const shown = await readKnown(
        reading.pipe(
          map(({ status, listMinutes }) =>
            status.kind === 'ready' && listMinutes !== undefined
              ? {
                titles: status.data.map(({ card }) => card.posterTitle),
                listMinutes,
              }
              : undefined
          ),
        ),
      );

      // Of Heretic and Silo, the Hide leaves Silo.
      expect(shown).toEqual({ titles: ['Silo'], listMinutes: 900 });
    });

    it("should read no List runtime for the favourites of a type, though the page's header has one", async () => {
      openAt(`${FAVORITES_PATH}?display=movie`);
      servePaged({
        url: USER_FAVORITES_URL,
        body: [WATCHED_MOVIE_ROW],
        listTotalRuntime: 5000,
      });
      const { reading } = await renderList(FAVORITES, { type: 'movie' });

      expect((await landedReading(reading)).listMinutes).toBeNull();
    });

    it('should keep every figure of the favourites under a Fade', async () => {
      openAt(`${FAVORITES_PATH}?fade=watched`);
      servePaged({
        url: USER_FAVORITES_URL,
        body: FavoritedMediaResponseMock,
        listTotalRuntime: 5000,
      });
      const { reading } = await renderList(FAVORITES);

      const rows = await readyRows(reading);

      expect(rows.map(({ isFaded }) => isFaded)).toEqual([true, false]);
      expect(await landedReading(reading)).toMatchObject({
        listMinutes: 5000,
        minutes: 1011,
        itemCount: 2,
      });
    });

    describe('under a Hide or a term', () => {
      // A movie of 111 minutes on each of the two pages read, the first one watched.
      const serveOverTwoReads = (url: string) =>
        serveTwoPages({
          url,
          first: [movieListItem(HERETIC.id, 1)],
          second: [movieListItem(2)],
        });

      it('should sum to 0 when the Hide leaves none of the list, not read the total it is given', async () => {
        openAt(`${OFFICIAL_LIST_PAGE_PATH}?hide=watched`);
        servePaged({ url: OFFICIAL_LIST_ITEMS_URL, body: [WATCHED_MOVIE_ROW] });
        const { reading } = await renderList(
          { ...OFFICIAL, totalRuntime: of(11768) },
          HIDES_WATCHED,
        );

        expect((await landedReading(reading)).listMinutes).toBe(0);
      });

      it.each(
        [
          { by: 'nothing else', values: {} },
          { by: 'a type', values: { type: 'movie' } },
          { by: 'a genre', values: { genre: 'drama' } },
        ] as const,
      )(
        'should sum what the Hide leaves of the list filtered by $by, not read the total it is given',
        async ({ values }) => {
          openAt(`${OFFICIAL_LIST_PAGE_PATH}?hide=watched`);
          serveOverTwoReads(OFFICIAL_LIST_ITEMS_URL);
          const { reading } = await renderList(
            { ...OFFICIAL, totalRuntime: of(11768) },
            { ...HIDES_WATCHED, ...values },
          );

          expect((await landedReading(reading)).listMinutes).toBe(111);
        },
      );

      it.each([
        { by: 'a term', values: { term: 'heretic' }, minutes: 222 },
        {
          by: 'a term and a Hide',
          values: { term: 'heretic', ...HIDES_WATCHED },
          minutes: 111,
        },
        { by: 'a term nothing matches', values: { term: 'lamb' }, minutes: 0 },
      ])(
        'should sum what $by leaves of the list, not read the total it is given',
        async ({ values, minutes }) => {
          openAt(OFFICIAL_LIST_PAGE_PATH);
          serveOverTwoReads(OFFICIAL_LIST_ITEMS_URL);
          const { reading } = await renderList(
            { ...OFFICIAL, totalRuntime: of(11768) },
            values,
          );

          expect((await landedReading(reading)).listMinutes).toBe(minutes);
        },
      );

      it('should sum what the Hide leaves without a total, only once the whole list is in', async () => {
        openAt(`${WATCHLIST_PATH}?hide=watched`);
        serveOverTwoReads(USER_WATCHLIST_URL);
        const { reading } = await renderItems(HIDES_WATCHED);
        const listMinutes = collectDistinctStates(
          reading.pipe(map((read) => read.listMinutes)),
        );

        await landedReading(reading);

        expect(listMinutes).toEqual([undefined, 111]);
      });

      it('should sum to 0 when the Hide leaves none of the list', async () => {
        openAt(`${WATCHLIST_PATH}?hide=watched`);
        serveWatchlist([WATCHED_MOVIE_ROW]);
        const { reading } = await renderItems(HIDES_WATCHED);

        await nextOf(statusOf(reading), 'empty');

        expect((await landedReading(reading)).listMinutes).toBe(0);
      });
    });

    it('should read no List runtime without a total or a header, the page still summed', async () => {
      openAt(WATCHLIST_PATH);
      const { reading } = await renderItems();

      expect(await readingOf(reading, 'listMinutes')).toBeNull();
      expect((await landedReading(reading)).minutes).toBe(3090);
    });
  });

  describe('a page past the last', () => {
    it('should replace a page past the last with the last page', async () => {
      openAt(`${WATCHLIST_PATH}?page=5`);
      servePaged({
        url: USER_WATCHLIST_URL,
        body: [],
        page: 5,
        pageCount: 2,
        itemCount: 130,
      });
      const { reading } = await renderItems({ page: 5 });
      collectDistinctStates(reading);

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?page=2`)
      );
    });

    it('should read a page past the last as loading, never empty, until the replace', async () => {
      openAt(`${WATCHLIST_PATH}?page=5`);
      servePaged({
        url: USER_WATCHLIST_URL,
        body: [],
        page: 5,
        pageCount: 2,
        itemCount: 130,
      });
      const { reading } = await renderItems({ page: 5 });
      const kinds = kindsOf(statusOf(reading));

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?page=2`)
      );

      expect(kinds).toEqual(['loading']);
    });

    it("should replace a page past the count read's last page under a genre filter", async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama&page=2`);
      serveGenre({
        grid: () =>
          pagedResponse({ body: [], page: 2, pageCount: 9, itemCount: 999 }),
        count: countOf(100),
      });
      const { reading } = await renderItems({ genre: 'drama', page: 2 });
      collectDistinctStates(reading);

      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?genres=drama`)
      );
    });

    it('should never read an empty page past the last under a genre filter before the count lands', async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama&page=2`);
      const countRead = holdResponse(() => countResponse(100));
      serveGenre({
        grid: () =>
          pagedResponse({ body: [], page: 2, pageCount: 9, itemCount: 999 }),
        count: (page) => page === '1' ? countRead.answer() : countResponse(0),
      });
      const { reading } = await renderItems({ genre: 'drama', page: 2 });
      const kinds = kindsOf(statusOf(reading));

      // The page has landed once its runtimes are summed.
      await readKnown(reading.pipe(map(({ minutes }) => minutes)));
      await countRead.requested;
      countRead.release();
      await waitFor(() =>
        expect(lastReplace()).toBe(`${WATCHLIST_PATH}?genres=drama`)
      );

      expect(kinds).toEqual(['loading']);
    });

    it("should not replace a later page on Retry after the count read's later page fails, until the whole count lands", async () => {
      openAt(`${WATCHLIST_PATH}?genres=drama&page=5`);
      serveGenre({
        grid: genreGrid,
        count: (page) =>
          page === '2' ? notFound() : countResponse(MAX_PAGE_LIMIT),
      });
      const { reading, waitForLateRequests } = await renderItems({
        genre: 'drama',
        page: 5,
      });
      const failed = await nextOf(statusOf(reading), 'error');
      const itemCounts = collectDistinctStates(
        reading.pipe(map(({ itemCount }) => itemCount)),
      );
      // Two full pages and an empty third: five pages of the grid.
      serveGenre({
        grid: genreGrid,
        count: (page) => countResponse(page === '3' ? 0 : MAX_PAGE_LIMIT),
      });

      failed.retry();
      await waitFor(() => expect(itemCounts.at(-1)).toBe(2 * MAX_PAGE_LIMIT));
      await waitForLateRequests();

      expect(goto).not.toHaveBeenCalled();
    });

    it('should not replace the page once its reading has no reader', async () => {
      openAt(`${WATCHLIST_PATH}?page=5`);
      const held = holdRequest({
        method: 'get',
        url: USER_WATCHLIST_URL,
        answer: () =>
          pagedResponse({ body: [], page: 5, pageCount: 2, itemCount: 130 }),
      });
      const { reading, waitForLateRequests } = await renderItems({ page: 5 });
      const subscription = reading.subscribe();
      await held.requested;

      subscription.unsubscribe();
      held.release();
      await waitForLateRequests();

      expect(goto).not.toHaveBeenCalled();
    });

    it('should keep a page within the list', async () => {
      openAt(`${WATCHLIST_PATH}?page=2`);
      servePaged({
        url: USER_WATCHLIST_URL,
        body: WatchlistPreviewResponseMock,
        page: 2,
        pageCount: 3,
      });
      const { reading, waitForLateRequests } = await renderItems({ page: 2 });
      collectDistinctStates(reading);

      await readKnown(reading.pipe(map(({ pages }) => pages.total)));
      await waitForLateRequests();

      expect(goto).not.toHaveBeenCalled();
    });
  });

  describe('favorites', () => {
    it('should read the favourites with their ranks, each with its card', async () => {
      openAt(FAVORITES_PATH);
      const { reading } = await renderList(FAVORITES);

      const rows = await readyRows(reading);

      expect(rows.map((row) => row.entry.rank)).toEqual([1, 4]);
      expect(rows.map((row) => row.card.posterTitle)).toEqual([
        'Heretic',
        'Silo',
      ]);
    });

    it("should request the user's favourites of its type, sorted", async () => {
      openAt(`${FAVORITES_PATH}?display=movie&sort=title,asc`);

      const requests = await captureRequests(async () => {
        const { reading } = await renderList(FAVORITES, {
          type: 'movie',
          sort: { by: 'title', how: 'asc' },
        });
        await readyRows(reading);
      }, { pathIncludes: '/favorites/' });

      expect(requests).toEqual(['GET /users/me/favorites/movies/title/asc']);
    });

    it('should send the genre filter on the favourites request', async () => {
      openAt(`${FAVORITES_PATH}?genres=drama`);
      const searches = recordSearches(
        USER_FAVORITES_URL,
        FavoritedMediaResponseMock,
      );
      const { reading } = await renderList(FAVORITES, { genre: 'drama' });

      await readyRows(reading);

      expect(searches.map((search) => search.get('genres'))).toEqual([
        'drama',
      ]);
    });

    it('should read the counts from the entries, not the headers', async () => {
      openAt(FAVORITES_PATH);
      servePaged({
        url: USER_FAVORITES_URL,
        body: FavoritedMediaResponseMock,
        pageCount: 9,
        itemCount: 999,
      });
      const { reading } = await renderList(FAVORITES);

      expect(await readingOf(reading, 'itemCount')).toBe(2);
      expect(await readingOf(reading, 'pages')).toEqual({
        current: 1,
        total: 1,
      });
    });

    it("should sum the favourites' runtimes and take the first one's fanart", async () => {
      openAt(FAVORITES_PATH);
      const { reading } = await renderList(FAVORITES);

      // 111 for Heretic, 900 for Silo.
      expect(await readingOf(reading, 'minutes')).toBe(1011);
      expect(await readingOf(reading, 'cover')).toBe(
        MovieHereticMappedMock.cover.url.full,
      );
    });

    it('should read page 1 under a later page and replace it, reading loading until then', async () => {
      openAt(`${FAVORITES_PATH}?page=2`);
      const searches = recordSearches(
        USER_FAVORITES_URL,
        FavoritedMediaResponseMock,
      );
      const { reading } = await renderList(FAVORITES, { page: 2 });
      const kinds = kindsOf(statusOf(reading));

      await waitFor(() => expect(lastReplace()).toBe(FAVORITES_PATH));

      expect(searches.map((search) => search.get('page'))).toEqual(['1']);
      expect(await readingOf(reading, 'itemCount')).toBe(2);
      expect(kinds).toEqual(['loading']);
    });

    it("should leave a write's wait to end once the page is left, while its cache entry stays read", async () => {
      openAt(`${FAVORITES_PATH}?hide=watched`);
      servePaged({ url: USER_FAVORITES_URL, body: FavoritedMediaResponseMock });
      const { passReadGrace } = fakeReadGrace();
      const { reading, row, invalidateAll } = await renderSettledHistory(
        () => ({
          ...useListItems({
            list: 'favorites',
            params: useListParams({ types: LIST_TYPES.favorites }),
            values: { ...DEFAULT_LIST_VALUES, ...HIDES_WATCHED },
          }),
          row: useBuiltInListRows().favorites,
          ...useInvalidator(),
        }),
      );
      collectStates(row);
      // Its only subscription, so the page's read leaves with it.
      await readyRows(reading);
      await passReadGrace();

      await expect(invalidateAll([InvalidateAction.Favorited('movie')]))
        .resolves.toBeUndefined();
    });

    it('should read the favourites under a Hide in the one page of 120 read with none, and count what it leaves', async () => {
      openAt(`${FAVORITES_PATH}?hide=watched`);
      const searches = recordSearches(
        USER_FAVORITES_URL,
        FavoritedMediaResponseMock,
      );
      const { reading, waitForLateRequests } = await renderList(
        FAVORITES,
        HIDES_WATCHED,
      );

      const rows = await readyRows(reading);
      await waitForLateRequests();

      expect(rows.map((row) => row.card.posterTitle)).toEqual(['Silo']);
      expect(await readingOf(reading, 'itemCount')).toBe(1);
      expect(
        searches.map((search) => [search.get('page'), search.get('limit')]),
      ).toEqual([['1', '120']]);
    });

    it("should read the watched count from the grid's own page", async () => {
      openAt(FAVORITES_PATH);

      const requests = await captureRequests(async () => {
        const { reading, watched } = await renderShare({
          ...FAVORITES,
          count: 2,
        });
        await readyRows(reading);

        expect(await readKnown(watched)).toEqual({
          watched: 1,
          total: 2,
        });
      }, { pathIncludes: '/favorites/' });

      expect(requests).toEqual([toRequestLabel('GET', FAVORITES_READ_URL)]);
    });

    it.each(
      [
        {
          filter: 'a term',
          values: { term: 'silo' },
          left: { titles: ['Silo'], itemCount: 1, listMinutes: 900 },
        },
        {
          filter: 'a term that nothing matches',
          values: { term: 'lamb' },
          left: { titles: [], itemCount: 0, listMinutes: 0 },
        },
        {
          filter: 'a term whose one match a Hide drops',
          values: { term: 'heretic', ...HIDES_WATCHED },
          left: { titles: [], itemCount: 0, listMinutes: 0 },
        },
        {
          filter: 'a term and a type',
          values: { term: 'silo', type: 'show' },
          left: { titles: ['Silo'], itemCount: 1, listMinutes: 900 },
        },
      ] as const,
    )(
      'should show, count and sum the favourites $filter leaves, from the one page of 120',
      async ({ values, left }) => {
        openAt(FAVORITES_PATH);
        const answer = () =>
          pagedResponse({
            body: FavoritedMediaResponseMock,
            listTotalRuntime: 5000,
          });
        const searches = recordSearches(USER_FAVORITES_URL, answer);
        const { reading, waitForLateRequests } = await renderList(
          FAVORITES,
          values,
        );

        const { status, itemCount, listMinutes } = await landedReading(reading);
        await waitForLateRequests();

        const rows = status.kind === 'ready' ? status.data : [];
        expect({
          titles: rows.map(({ card }) => card.posterTitle),
          itemCount,
          listMinutes,
        }).toEqual(left);
        expect(
          searches.map((search) => [search.get('page'), search.get('limit')]),
        ).toEqual([['1', '120']]);
      },
    );

    it('should count the watched favourites a Hide leaves', async () => {
      openAt(`${FAVORITES_PATH}?hide=watched`);
      const { watched } = await renderShare(
        { ...FAVORITES, count: 1 },
        HIDES_WATCHED,
      );

      // Of Heretic, watched, and Silo, the Hide leaves Silo.
      expect(await readKnown(watched)).toEqual({ watched: 0, total: 1 });
    });

    it.each([
      {
        name: 'is held',
        kind: 'loading',
        setRatings: () => {
          holdRequest({ method: 'get', url: RATED_MOVIES_URL });
        },
      },
      {
        name: 'failed',
        kind: 'error',
        setRatings: () => failOnce(RATED_MOVIES_URL),
      },
    ])(
      'should keep the count, the runtime and the watched share under a Fade whose store $name',
      async ({ kind, setRatings }) => {
        openAt(`${FAVORITES_PATH}?fade=rated`);
        servePaged({
          url: USER_FAVORITES_URL,
          body: FavoritedMediaResponseMock,
          listTotalRuntime: 5000,
        });
        setRatings();
        const { reading, watched } = await renderShare({
          ...FAVORITES,
          count: 2,
        });
        const readings = collectStates(reading);

        await waitFor(() =>
          expect(readings.at(-1)).toMatchObject({
            status: { kind },
            itemCount: 2,
            pages: { current: 1, total: 1 },
            minutes: 1011,
            listMinutes: 5000,
          })
        );
        expect(await readKnown(watched)).toEqual({ watched: 1, total: 2 });
      },
    );
  });

  describe.each(LISTS)('$name', (kind) => {
    const { pagePath, itemsRead: { url, path, entries }, titles } = kind;

    it("should read the page's entries, each with its card", async () => {
      openAt(pagePath);
      const { reading } = await renderList(kind);

      const rows = await readyRows(reading);

      expect(rows.map((row) => row.entry)).toEqual(entries);
      expect(rows.map((row) => row.card.posterTitle)).toEqual(titles);
    });

    it.each([
      { eye: 'no eye state', search: '' },
      { eye: 'a Fade alone', search: '&fade=watched' },
    ])(
      'should request the page it is given, of its type, 120 at a time under $eye',
      async ({ search }) => {
        openAt(`${pagePath}?display=episode&page=2${search}`);
        const searches = recordSearches(url, []);

        const requests = await captureRequests(async () => {
          const { reading } = await renderList(kind, {
            type: 'episode',
            page: 2,
          });
          await nextOf(statusOf(reading), 'empty');
        }, { pathIncludes: path });

        expect(requests).toEqual([`GET ${path}/episodes/rank/asc`]);
        expect(
          searches.map((search) => [search.get('page'), search.get('limit')]),
        ).toEqual([['2', '120']]);
      },
    );

    it('should read an episode with its own art, for a wide card', async () => {
      openAt(`${pagePath}?display=episode`);
      servePaged({ url, body: [DEVS_EPISODE_ROW] });
      const { reading } = await renderList(kind, { type: 'episode' });

      const rows = await readyRows(reading);

      expect(rows.map(({ card }) => card.posterTitle)).toEqual(['Devs']);
      // Only an episode's card carries a screenshot.
      expect(rows.every(({ card }) => card.screenshot !== undefined)).toBe(
        true,
      );
    });

    it('should read the item and page counts from the page headers', async () => {
      openAt(pagePath);
      servePaged({
        url,
        body: WatchlistPreviewResponseMock,
        pageCount: 3,
        itemCount: 300,
      });
      const { reading } = await renderList(kind);

      expect(await readingOf(reading, 'itemCount')).toBe(300);
      expect(await readingOf(reading, 'pages')).toEqual({
        current: 1,
        total: 3,
      });
    });

    it('should read the counts under a genre filter from the count read', async () => {
      openAt(`${pagePath}?genres=drama`);
      serveGenre({ url, grid: genreGrid, count: countOf(121) });
      const { reading } = await renderList(kind, { genre: 'drama' });

      expect(await readingOf(reading, 'itemCount')).toBe(121);
      expect(
        await readKnown(reading.pipe(map(({ pages }) => pages.total))),
      ).toBe(2);
    });

    it("should read no watched count once a page of the count's own read fails", async () => {
      openAt(pagePath);
      serveTwoPages({ url, first: [movieListItem(1)], second: notFound });
      const { watched } = await renderShare({
        ...kind,
        count: LIST_PAGE_SIZE + 1,
      });

      expect(await readKnown(watched)).toBeNull();
    });

    it('should read the watched count at 120 a page without a Hide', async () => {
      openAt(pagePath);
      const searches = recordSearches(
        url,
        () => pagedResponse({ body: [movieListItem(1)] }),
      );
      const { watched } = await renderShare({ ...kind, count: 121 });

      await readKnown(watched);

      expect(
        searches.map((search) => [search.get('page'), search.get('limit')]),
      ).toEqual([['1', '120'], ['2', '120']]);
    });

    it.each([
      {
        filter: 'a Hide',
        values: HIDES_WATCHED,
        // Movies 1 and 2, neither watched.
        share: { watched: 0, total: 2 },
      },
      {
        filter: 'a term',
        values: { term: 'heretic' },
        share: { watched: 2, total: 4 },
      },
      {
        filter: 'a term and a Hide',
        values: { term: 'heretic', ...HIDES_WATCHED },
        share: { watched: 0, total: 2 },
      },
    ])(
      'should count the watched items $filter leaves over every page, with no read but the whole one',
      async ({ values, share }) => {
        openAt(pagePath);
        const rowsOf = (page: number) => [
          movieListItem(HERETIC.id, 10 + page),
          { ...WATCHED_SHOW_ROW, id: 20 + page },
          movieListItem(page),
        ];
        const searches = serveTwoPages({
          url,
          first: rowsOf(1),
          second: rowsOf(2),
        });
        const { reading, watched, waitForLateRequests } = await renderShare(
          { ...kind, count: share.total },
          values,
        );

        expect(await readingOf(reading, 'itemCount')).toBe(share.total);
        expect(await readKnown(watched)).toEqual(share);
        await waitForLateRequests();

        expectWholeRead(searches, 2);
      },
    );

    it.each([
      { page: 1, shown: { count: LIST_PAGE_SIZE, first: 'movie-2' } },
      { page: 2, shown: { count: 1, first: `movie-${LIST_PAGE_SIZE + 2}` } },
    ])(
      'should fill page $page of the view under a Hide, its pages and its items counting what the Hide leaves',
      async ({ page, shown }) => {
        openAt(`${pagePath}?hide=watched&page=${page}`);
        // A watched movie leads each page read, and one more than a page of the view is left.
        serveTwoPages({
          url,
          first: [
            movieListItem(HERETIC.id, 1),
            ...pageIds({ page: 1, pageSize: LIST_PAGE_SIZE })
              .map((id) => movieListItem(id + 1)),
          ],
          second: [
            movieListItem(HERETIC.id, LIST_PAGE_SIZE + 3),
            movieListItem(LIST_PAGE_SIZE + 2),
          ],
        });
        const { reading } = await renderList(kind, {
          ...HIDES_WATCHED,
          page,
        });

        const rows = await readyRows(reading);

        expect({ count: rows.length, first: rows.at(0)?.entry.key })
          .toEqual(shown);
        expect(await readingOf(reading, 'pages')).toEqual({
          current: page,
          total: 2,
        });
        expect(await readingOf(reading, 'itemCount')).toBe(LIST_PAGE_SIZE + 1);
      },
    );

    it('should show, count and page the titles that hold a term, from every page of a type', async () => {
      openAt(`${pagePath}?display=movie&terms=heretic`);
      serveTwoPages({
        url,
        first: [movieListItem(1), WATCHLIST_MOVIE_ROW],
        second: [movieListItem(2)],
      });

      const requests = await captureRequests(async () => {
        const { reading } = await renderList(kind, {
          type: 'movie',
          term: 'heretic',
        });

        const rows = await readyRows(reading);

        expect(rows.map(({ entry }) => entry.key)).toEqual([
          'movie-1',
          'movie-2',
        ]);
        expect(await readingOf(reading, 'itemCount')).toBe(2);
        expect(await readingOf(reading, 'pages')).toEqual({
          current: 1,
          total: 1,
        });
      }, { pathIncludes: path });

      expect(requests).toEqual([
        `GET ${path}/movies/rank/asc`,
        `GET ${path}/movies/rank/asc`,
      ]);
    });

    it('should match a season by the label its card shows', async () => {
      openAt(`${pagePath}?terms=season+2`);
      const season = (number: number) => ({
        ...WATCHLIST_SEASON_ROW,
        id: number,
        season: {
          ...WATCHLIST_SEASON_ROW.season,
          number,
          title: `Season ${number}`,
        },
      });
      servePaged({ url, body: [season(1), season(2), movieListItem(3)] });
      const { reading } = await renderList(kind, { term: 'season 2' });

      const rows = await readyRows(reading);

      expect(rows.map(({ entry }) => entry.key)).toEqual(['season-2']);
    });

    it('should read the whole list under a Hide and a genre at the most a page holds, with no count read', async () => {
      openAt(`${pagePath}?display=movie&genres=drama&hide=watched`);
      // A count read pages until an empty page, so only the first answer holds entries.
      const answer = vi.fn(() => pagedResponse({ body: [] }))
        .mockImplementationOnce(() =>
          pagedResponse({ body: [movieListItem(1), movieListItem(2)] })
        );
      const searches = recordSearches(url, answer);

      const requests = await captureRequests(async () => {
        const { reading, waitForLateRequests } = await renderList(kind, {
          ...HIDES_WATCHED,
          type: 'movie',
          genre: 'drama',
        });
        await landedReading(reading);
        await waitForLateRequests();
      }, { pathIncludes: path });

      expect(requests).toEqual([`GET ${path}/movies/rank/asc`]);
      expect(
        searches.map((search) =>
          ['page', 'limit', 'genres'].map((param) => search.get(param))
        ),
      ).toEqual([['1', String(MAX_PAGE_LIMIT), 'drama']]);
    });

    it("should read the watched count over every page, the grid's own first page included", async () => {
      openAt(pagePath);
      serveTwoPages({
        url,
        first: [WATCHED_MOVIE_ROW, WATCHLIST_MOVIE_ROW],
        second: [WATCHED_SHOW_ROW],
      });

      const requests = await captureRequests(async () => {
        const { reading, watched } = await renderShare({
          ...kind,
          count: 121,
        });
        await readyRows(reading);

        expect(await readKnown(watched)).toEqual({
          watched: 2,
          total: 121,
        });
      }, { pathIncludes: path });

      expect(requests).toEqual([
        `GET ${path}/all/rank/asc`,
        `GET ${path}/all/rank/asc`,
      ]);
    });
  });
});
