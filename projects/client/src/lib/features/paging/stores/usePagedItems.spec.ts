import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import {
  type MediaCard,
  toMediaCard,
} from '$lib/features/media-card/toMediaCard.ts';
import {
  type ActivityHistory,
  activityHistoryQuery,
} from '$lib/requests/queries/users/activityHistoryQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { HISTORY_PAGE_SIZE } from '$lib/utils/HISTORY_PAGE_SIZE.ts';
import { DEVS_CARD } from '$mocks/data/media-card/DEVS_CARD.ts';
import { DEVS_ID_MOVIE_CARD } from '$mocks/data/media-card/DEVS_ID_MOVIE_CARD.ts';
import { WATCHLIST_URL } from '$mocks/data/sync/WATCHLIST_URL.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { HISTORY_URL } from '$mocks/data/users/HISTORY_URL.ts';
import { ActivityHistoryMappedMock } from '$mocks/data/users/mapped/ActivityHistoryMappedMock.ts';
import { ActivityHistoryResponseMock } from '$mocks/data/users/response/ActivityHistoryResponseMock.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import type { PagedResponseParams } from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { renderSettledHistory } from '$test/beds/store/renderSettledHistory.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { waitFor } from '@testing-library/svelte';
import type { Observable } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { type CountRead, usePagedItems } from './usePagedItems.ts';

type HistoryItemsOptions = {
  page?: number;
  countRead?: CountRead;
  states?: Observable<EyeStates>;
  toCard?: (entry: ActivityHistory) => MediaCard;
};

const HERETIC_ROW = assertDefined(
  ActivityHistoryResponseMock.find((row) => row.type === 'movie'),
);

// A store over the user's history, the paging read by a caller other than the lists.
function historyItems(
  { page = FIRST_PAGE, ...options }: HistoryItemsOptions = {},
) {
  const replacePage = vi.fn();
  const store = () => ({
    dropped: useUser().dropped,
    reading: usePagedItems({
      query: activityHistoryQuery,
      params: { slug: 'me', limit: HISTORY_PAGE_SIZE },
      page,
      pageSize: HISTORY_PAGE_SIZE,
      toCard: toMediaCard,
      toCover: toListItemCover,
      replacePage,
      ...options,
    }),
    waitForLateRequests: useWaitForLateRequests(),
  });

  return { store, replacePage };
}

function serveHistory(params: PagedResponseParams) {
  servePaged({ url: HISTORY_URL, ...params });
}

async function readPage(page: number = FIRST_PAGE) {
  const { store, replacePage } = historyItems({ page });
  const { reading } = await renderStore(store);

  return { reading, replacePage };
}

describe('store: usePagedItems', () => {
  describe('paged reads', () => {
    it('should read a page with no entries as empty', async () => {
      serveHistory({ body: [] });
      const { reading } = await readPage();

      expect(await nextOf(statusOf(reading), 'empty')).toEqual({
        kind: 'empty',
      });
    });

    it('should read a failed read as error, and land the page on Retry', async () => {
      failOnce(HISTORY_URL);
      const { reading } = await readPage();
      const kinds = kindsOf(statusOf(reading));

      const failed = await nextOf(statusOf(reading), 'error');
      failed.retry();
      await nextOf(statusOf(reading), 'ready');

      expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
    });

    it('should read the item and page counts from the page headers', async () => {
      serveHistory({ body: [], pageCount: 3, itemCount: 150 });
      const { reading } = await readPage();

      expect(await readingOf(reading, 'itemCount')).toBe(150);
      expect(await readingOf(reading, 'pages')).toEqual({
        current: 1,
        total: 3,
      });
    });

    it('should pass the page meta through, trendingUserCount included', async () => {
      serveHistory({
        body: [],
        page: 2,
        pageCount: 3,
        itemCount: 150,
        trendingUserCount: 1234,
      });
      const { reading } = await readPage(2);

      expect(await readingOf(reading, 'meta')).toEqual({
        type: 'paginated',
        current: 2,
        total: 3,
        itemCount: 150,
        trendingUserCount: 1234,
      });
    });

    it('should replace a page past the last with the last page, reading loading until then', async () => {
      serveHistory({ body: [], page: 5, pageCount: 2, itemCount: 100 });
      const { reading, replacePage } = await readPage(5);
      const kinds = kindsOf(statusOf(reading));

      await waitFor(() => expect(replacePage).toHaveBeenCalledWith(2));

      expect(kinds).toEqual(['loading']);
    });

    it("should take the cover from the page's first entry", async () => {
      const { reading } = await readPage();

      expect(await readingOf(reading, 'cover')).toBe(
        toListItemCover(assertDefined(ActivityHistoryMappedMock.at(0))),
      );
    });
  });

  describe('states', () => {
    it("should read loading, then the page's entries, each with its card", async () => {
      const { store } = historyItems();
      const { reading } = await renderStore(store);
      const kinds = kindsOf(statusOf(reading));

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(kinds).toEqual(['loading', 'ready']);
      expect(ready.data.map((row) => row.entry)).toEqual(
        ActivityHistoryMappedMock,
      );
      expect(ready.data.map((row) => row.card)).toEqual(
        ActivityHistoryMappedMock.map(toMediaCard),
      );
    });
  });

  describe('counts', () => {
    it("should read a 'length' count read's counts from page 1 and replace a later page with page 1", async () => {
      const searches = recordSearches(HISTORY_URL, ActivityHistoryResponseMock);
      const { store, replacePage } = historyItems({
        page: 2,
        countRead: 'length',
      });
      const { reading } = await renderStore(store);
      const kinds = kindsOf(statusOf(reading));

      await waitFor(() => expect(replacePage).toHaveBeenCalledWith(1));

      expect(searches.map((search) => search.get('page'))).toEqual(['1']);
      expect(await readingOf(reading, 'itemCount')).toBe(2);
      expect(kinds).toEqual(['loading']);
    });

    it.each([
      {
        name: 'the page',
        url: HISTORY_URL,
        request: 'GET /users/me/history/',
      },
      {
        name: 'a store the eye needs',
        url: WATCHLIST_URL,
        request: 'GET /sync/watchlist/all/rank/asc',
      },
    ])(
      'should run a failed count read and $name again in one retry when both failed',
      async ({ url, request }) => {
        failOnce(url);
        const retryCount = vi.fn();
        const { store } = historyItems({
          states: valueObservable({ watchlisted: 'fade' }),
          countRead: valueObservable<SectionStatus<number>>({
            kind: 'error',
            retry: retryCount,
          }),
        });
        const { reading, waitForLateRequests } = await renderStore(store);
        kindsOf(statusOf(reading));
        await waitForLateRequests();
        const failed = await nextOf(statusOf(reading), 'error');

        const requests = await captureRequests(async () => {
          failed.retry();
          await waitForLateRequests();
        });

        expect(retryCount).toHaveBeenCalledOnce();
        expect(requests).toEqual([request]);
      },
    );
  });

  describe('a page past the last', () => {
    it('should read a later page that comes back empty as loading while its count read is pending', async () => {
      serveHistory({ body: [], page: 2, pageCount: 9, itemCount: 999 });
      const { store } = historyItems({
        page: 2,
        countRead: valueObservable<SectionStatus<number>>(LOADING_STATUS),
      });
      const { reading } = await renderStore(store);
      const kinds = kindsOf(statusOf(reading));

      expect(await readingOf(reading, 'entries')).toEqual([]);
      expect(kinds).toEqual(['loading']);
    });

    it('should read a later page within the page headers that comes back empty as empty', async () => {
      serveHistory({ body: [], page: 2, pageCount: 2, itemCount: 60 });
      const { store, replacePage } = historyItems({ page: 2 });
      const { reading, waitForLateRequests } = await renderStore(store);

      await nextOf(statusOf(reading), 'empty');
      await waitForLateRequests();

      expect(replacePage).not.toHaveBeenCalled();
    });
  });

  describe('dropped', () => {
    it("should carry a dropped show's date on the show's card", async () => {
      serveHistory({ body: [HERETIC_ROW] });
      const { store } = historyItems({
        toCard: () => DEVS_CARD.card,
      });
      const { reading, dropped } = await renderSettledHistory(store);
      await readKnown(dropped);

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.map((row) => row.droppedAt)).toEqual([DROPPED_AT]);
    });

    it("should carry no date on a row that is not a show, though its id is a dropped show's", async () => {
      serveHistory({ body: [HERETIC_ROW] });
      const { store } = historyItems({
        toCard: () => DEVS_ID_MOVIE_CARD.card,
      });
      const { reading, dropped } = await renderSettledHistory(store);
      await readKnown(dropped);

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.at(0)).not.toHaveProperty('droppedAt');
    });
  });

  describe('eye', () => {
    it('should keep a watched row unfaded without an eye', async () => {
      serveHistory({ body: [HERETIC_ROW] });
      const { store } = historyItems();
      const { reading } = await renderSettledHistory(store);

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.map((row) => row.isFaded)).toEqual([false]);
    });

    it('should fade a watched row under fade', async () => {
      serveHistory({ body: [HERETIC_ROW] });
      const { store } = historyItems({
        states: valueObservable({ watched: 'fade' }),
      });
      const { reading } = await renderSettledHistory(store);

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.map((row) => row.isFaded)).toEqual([true]);
    });

    it('should drop a watched row under hide, leaving the counts and the entries', async () => {
      serveHistory({
        body: ActivityHistoryResponseMock,
        pageCount: 3,
        itemCount: 150,
      });
      const { store } = historyItems({
        states: valueObservable({ watched: 'hide' }),
      });
      const { reading } = await renderSettledHistory(store);

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.map((row) => row.entry.type)).toEqual(['episode']);
      expect(await readingOf(reading, 'itemCount')).toBe(150);
      expect(await readingOf(reading, 'pages')).toEqual({
        current: 1,
        total: 3,
      });
      expect(await readingOf(reading, 'entries')).toEqual(
        ActivityHistoryMappedMock,
      );
    });

    it.each<{ states: EyeStates; types: ReadonlyArray<[string, boolean]> }>([
      {
        states: { watchlisted: 'fade' },
        types: [['episode', true], ['movie', false]],
      },
      { states: { watchlisted: 'hide' }, types: [['movie', false]] },
    ])(
      'should fade or hide a row on the watchlist under $states',
      async ({ states, types }) => {
        const { store } = historyItems({ states: valueObservable(states) });
        const { reading } = await renderStore(store);

        const ready = await nextOf(statusOf(reading), 'ready');

        expect(ready.data.map((row) => [row.entry.type, row.isFaded]))
          .toEqual(types);
      },
    );

    it.each(
      [
        {
          name: 'some rows of',
          body: ActivityHistoryResponseMock,
          kind: 'ready',
          isEmptiedByHide: false,
          entries: ActivityHistoryMappedMock,
        },
        {
          name: 'nothing on',
          body: [],
          kind: 'empty',
          isEmptiedByHide: false,
          entries: [],
        },
        {
          name: 'every row of',
          body: [HERETIC_ROW],
          kind: 'empty',
          isEmptiedByHide: true,
          entries: ActivityHistoryMappedMock.filter((entry) =>
            entry.type === 'movie'
          ),
        },
      ] as const,
    )(
      'should read a page where hide drops $name the page as $kind, emptied by hide: $isEmptiedByHide, its entries keeping any hidden row',
      async ({ body, kind, isEmptiedByHide, entries }) => {
        serveHistory({ body });
        const { store } = historyItems({
          states: valueObservable({ watched: 'hide' }),
        });
        const { reading } = await renderSettledHistory(store);
        const readings = collectStates(reading);

        await nextOf(statusOf(reading), kind);

        expect(readings.at(-1)?.isEmptiedByHide).toBe(isEmptiedByHide);
        expect(await readingOf(reading, 'entries')).toEqual(entries);
      },
    );
  });
});
