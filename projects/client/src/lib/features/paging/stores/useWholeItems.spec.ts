import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { listItemsQuery } from '$lib/requests/queries/lists/listItemsQuery.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { LIST_PAGE_SIZE } from '$lib/utils/LIST_PAGE_SIZE.ts';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { HIDES_WATCHED } from '$mocks/data/filters/HIDES_WATCHED.ts';
import { FOREIGN_LIST } from '$mocks/data/lists/FOREIGN_LIST.ts';
import { FOREIGN_LIST_ITEMS_URL } from '$mocks/data/lists/FOREIGN_LIST_ITEMS_URL.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForUnobserved } from '$test/beds/query/useWaitForUnobserved.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { movieListItem } from '$test/beds/request/movieListItem.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { showListItem } from '$test/beds/request/showListItem.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { fakeReadGrace } from '$test/beds/store/fakeReadGrace.ts';
import { pagedItemsOf } from '$test/beds/store/pagedItemsOf.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { renderWatchedChange } from '$test/beds/store/renderWatchedChange.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import type { Observable } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { usePagedItems } from './usePagedItems.ts';
import { useWholeItems } from './useWholeItems.ts';

type WholeItemsProps = {
  values: { page: number; hidden: EyeStates };
  states: Observable<EyeStates>;
  replacePage: (page: number) => void;
};

const LIST_READ = {
  list: FOREIGN_LIST,
  sortBy: 'rank',
  sortHow: 'asc',
} as const;

const watched = (id: number) => movieListItem(HERETIC.id, id);

const wholeItems = pagedItemsOf(
  ({ values: { page, hidden }, states, replacePage }: WholeItemsProps) =>
    useWholeItems({
      query: listItemsQuery,
      params: LIST_READ,
      page,
      pageSize: 2,
      toCard: toListItemCard,
      toCover: ({ id }) => `/covers/${id}.jpg`,
      states,
      hidden,
      replacePage,
    }),
  { page: FIRST_PAGE, ...HIDES_WATCHED },
);

type Reading = ReturnType<ReturnType<typeof wholeItems>['store']>['reading'];

async function shownOf(reading: Reading) {
  const ready = await nextOf(statusOf(reading), 'ready');

  return ready.data.map(({ entry }) => entry.id);
}

describe('store: useWholeItems', () => {
  it.each([
    { page: 1, shown: [2, 4] },
    { page: 2, shown: [5] },
  ])(
    'should fill page $page of the view from every page of the list, and count the view',
    async ({ page, shown }) => {
      serveTwoPages({
        url: FOREIGN_LIST_ITEMS_URL,
        first: [watched(1), movieListItem(2)],
        second: [watched(3), movieListItem(4), movieListItem(5)],
      });
      const { reading } = await renderStore(wholeItems({ page }).store);

      expect(await shownOf(reading)).toEqual(shown);
      expect(await readingOf(reading, 'pages')).toEqual({
        current: page,
        total: 2,
      });
    },
  );

  it('should count the whole list, and take its entries and cover, with the hidden ones', async () => {
    serveTwoPages({
      url: FOREIGN_LIST_ITEMS_URL,
      first: [watched(1), movieListItem(2)],
      second: [watched(3), movieListItem(4)],
    });
    const { reading } = await renderStore(wholeItems({}).store);

    expect(await shownOf(reading)).toEqual([2, 4]);
    expect(await readingOf(reading, 'itemCount')).toBe(4);
    expect(await readingOf(reading, 'entries')).toMatchObject([
      { id: 1 },
      { id: 2 },
      { id: 3 },
      { id: 4 },
    ]);
    expect(await readingOf(reading, 'cover')).toBe('/covers/1.jpg');
  });

  it("should keep the list's first cover on a later page of the view", async () => {
    serveTwoPages({
      url: FOREIGN_LIST_ITEMS_URL,
      first: [movieListItem(1), movieListItem(2)],
      second: [movieListItem(3)],
    });
    const { reading } = await renderStore(wholeItems({ page: 2 }).store);

    expect(await shownOf(reading)).toEqual([3]);
    expect(await readingOf(reading, 'cover')).toBe('/covers/1.jpg');
  });

  it.each([
    {
      name: 'a view the Hide emptied',
      rows: [watched(1), watched(2), watched(3)],
      isEmptiedByHide: true,
    },
    { name: 'a list that holds nothing', rows: [], isEmptiedByHide: false },
  ])(
    'should read $name as one empty page, emptied by the Hide: $isEmptiedByHide',
    async ({ rows, isEmptiedByHide }) => {
      servePaged({ url: FOREIGN_LIST_ITEMS_URL, body: rows });
      const { reading } = await renderStore(wholeItems({}).store);
      const readings = collectStates(reading);

      await nextOf(statusOf(reading), 'empty');

      expect(readings.at(-1)).toMatchObject({
        isEmptiedByHide,
        pages: { current: 1, total: 1 },
        itemCount: rows.length,
      });
    },
  );

  it('should show two entries of one title, and an entry two pages serve once', async () => {
    serveTwoPages({
      url: FOREIGN_LIST_ITEMS_URL,
      first: [movieListItem(9000, 1)],
      second: [movieListItem(9000, 1), movieListItem(9000, 2)],
    });
    const { reading } = await renderStore(wholeItems({}).store);

    expect(await shownOf(reading)).toEqual([1, 2]);
    expect(await readingOf(reading, 'itemCount')).toBe(2);
  });

  it("should carry a dropped show's date on its row", async () => {
    servePaged({ url: FOREIGN_LIST_ITEMS_URL, body: [showListItem(DEVS.id)] });
    const { reading, dropped } = await renderStore(() => ({
      ...wholeItems({ hidden: { rated: 'hide' } }).store(),
      dropped: useUser().dropped,
    }));
    await readKnown(dropped);

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(ready.data.map(({ droppedAt }) => droppedAt)).toEqual([DROPPED_AT]);
  });

  describe('until the view is known', () => {
    it('should count nothing and replace no page while a later page of the read is held, then replace a page past the last once', async () => {
      const second = holdResponse(() =>
        pagedResponse({
          body: [watched(3), movieListItem(4), movieListItem(5)],
          page: 2,
          pageCount: 2,
        })
      );
      serveTwoPages({
        url: FOREIGN_LIST_ITEMS_URL,
        first: [watched(1), movieListItem(2)],
        second: second.answer,
      });
      const { store, replacePage } = wholeItems({ page: 9 });
      const { reading, waitForLateRequests } = await renderStore(() => ({
        ...store(),
        waitForLateRequests: useWaitForLateRequests(),
      }));
      const readings = collectStates(reading);

      await second.requested;
      await waitNegativeClaim();
      expect(readings.at(-1)).toMatchObject({
        status: { kind: 'loading' },
        pages: { current: 9, total: undefined },
        itemCount: undefined,
      });
      expect(replacePage).not.toHaveBeenCalled();

      second.release();
      await waitForLateRequests();
      expect(replacePage.mock.calls).toEqual([[2]]);
    });

    it('should count the list but not the view while a store the eye needs is held, then replace a page past the last once', async () => {
      const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
      serveTwoPages({
        url: FOREIGN_LIST_ITEMS_URL,
        first: [watched(1), movieListItem(2)],
        second: [movieListItem(3), movieListItem(4)],
      });
      const { store, replacePage } = wholeItems({ page: 9 });
      const { reading, waitForLateRequests } = await renderStore(() => ({
        ...store(),
        waitForLateRequests: useWaitForLateRequests(),
      }));
      const readings = collectStates(reading);

      await history.requested;
      expect(await readingOf(reading, 'itemCount')).toBe(4);
      await waitNegativeClaim();
      expect(readings.at(-1)).toMatchObject({
        status: { kind: 'loading' },
        pages: { current: 9, total: undefined },
      });
      expect(replacePage).not.toHaveBeenCalled();

      history.release();
      await waitForLateRequests();
      expect(replacePage.mock.calls).toEqual([[2]]);
    });
  });

  it('should read a failed later page as error, and land the view on Retry', async () => {
    const second = vi.fn(() =>
      pagedResponse({ body: [movieListItem(3)], page: 2, pageCount: 2 })
    ).mockImplementationOnce(notFound);
    serveTwoPages({
      url: FOREIGN_LIST_ITEMS_URL,
      first: [movieListItem(1)],
      second,
    });
    const { reading } = await renderStore(wholeItems({}).store);
    const kinds = kindsOf(statusOf(reading));

    const failed = await nextOf(statusOf(reading), 'error');
    failed.retry();

    expect(await shownOf(reading)).toEqual([1, 3]);
    expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
  });

  it('should fade by the live states, but hide only by the Hide it was built with', async () => {
    serveTwoPages({
      url: FOREIGN_LIST_ITEMS_URL,
      first: [movieListItem(1)],
      second: [movieListItem(2), movieListItem(3)],
    });
    const { states, statuses, waitForLateRequests } = await renderWatchedChange(
      wholeItems,
    );
    const fadesOf = (status: (typeof statuses)[number] | undefined) =>
      status?.kind === 'ready' &&
      status.data.map(({ entry, isFaded }) => [entry.id, isFaded]);

    states.next({ watched: 'hide', released: 'hide' });
    await waitForLateRequests();
    expect(fadesOf(statuses.at(-1))).toEqual([[1, false], [2, false]]);

    states.next({ watched: 'hide', released: 'fade' });
    await waitForLateRequests();
    expect(fadesOf(statuses.at(-1))).toEqual([[1, true], [2, true]]);
  });

  it("should leave a write's wait to end once its view is gone, while a page of the list stays on screen", async () => {
    const { passReadGrace } = fakeReadGrace();
    serveTwoPages({
      url: FOREIGN_LIST_ITEMS_URL,
      first: [watched(1)],
      second: [movieListItem(2)],
    });
    const query = listItemsQuery({
      ...LIST_READ,
      limit: MAX_PAGE_LIMIT,
      page: FIRST_PAGE,
    });
    const { reading, plain, invalidateAll, waitForUnobserved } =
      await renderStore(() => ({
        ...wholeItems({}).store(),
        plain: usePagedItems({
          query: listItemsQuery,
          params: LIST_READ,
          page: FIRST_PAGE,
          pageSize: LIST_PAGE_SIZE,
          toCard: toListItemCard,
          toCover: toListItemCover,
          replacePage: NOOP_FN,
        }),
        ...useInvalidator(),
        waitForUnobserved: useWaitForUnobserved(),
      }));
    kindsOf(statusOf(plain));
    await nextOf(statusOf(plain), 'ready');
    // Its only subscription, so the whole read leaves with it.
    expect(await shownOf(reading)).toEqual([2]);
    await passReadGrace();
    await waitForUnobserved({ queryKey: query.queryKey, exact: true });

    await expect(invalidateAll([InvalidateAction.Listed])).resolves
      .toBeUndefined();
  });
});
