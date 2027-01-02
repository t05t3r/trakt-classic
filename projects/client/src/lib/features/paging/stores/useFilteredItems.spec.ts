import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { matchesItemTerm } from '$lib/features/media-card/matchesItemTerm.ts';
import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import { toListItemCover } from '$lib/features/media-card/toListItemCover.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { listItemsQuery } from '$lib/requests/queries/lists/listItemsQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { LIST_PAGE_SIZE } from '$lib/utils/LIST_PAGE_SIZE.ts';
import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { HIDES_WATCHED } from '$mocks/data/filters/HIDES_WATCHED.ts';
import { FOREIGN_LIST } from '$mocks/data/lists/FOREIGN_LIST.ts';
import { FOREIGN_LIST_ITEMS_URL } from '$mocks/data/lists/FOREIGN_LIST_ITEMS_URL.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForUnobserved } from '$test/beds/query/useWaitForUnobserved.ts';
import { expectWholeRead } from '$test/beds/request/expectWholeRead.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { movieListItem } from '$test/beds/request/movieListItem.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { showListItem } from '$test/beds/request/showListItem.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { fakeReadGrace } from '$test/beds/store/fakeReadGrace.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { waitFor } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { useFilteredItems } from './useFilteredItems.ts';
import { usePagedItems } from './usePagedItems.ts';

const LIST_READ = {
  list: FOREIGN_LIST,
  sortBy: 'rank',
  sortHow: 'asc',
} as const;

const watched = (id: number) => movieListItem(HERETIC.id, id);

type FilteredItemsProps = {
  page?: number;
  term?: string;
  hidden?: EyeStates;
  states?: EyeStates;
};

function filteredItems(
  { page = FIRST_PAGE, term = '', hidden = {}, states = hidden }:
    FilteredItemsProps,
) {
  const replacePage = vi.fn<(page: number) => void>();
  const store = () =>
    useFilteredItems({
      query: listItemsQuery,
      params: LIST_READ,
      page,
      pageSize: 2,
      toCard: toListItemCard,
      toCover: toListItemCover,
      matches: matchesItemTerm,
      term,
      states: valueObservable(states),
      hidden,
      replacePage,
    });

  return { store, replacePage };
}

type Reading = ReturnType<ReturnType<typeof filteredItems>['store']>['reading'];

async function shownOf(reading: Reading) {
  const ready = await nextOf(statusOf(reading), 'ready');

  return ready.data.map(({ entry }) => entry.id);
}

describe('store: useFilteredItems', () => {
  describe('what it reads', () => {
    it.each(
      [
        { filter: 'no filter', props: {} },
        { filter: 'a Fade alone', props: { states: { watched: 'fade' } } },
      ] as const,
    )(
      'should read only the page it is given under $filter, with no whole list',
      async ({ props }) => {
        const searches = recordSearches(
          FOREIGN_LIST_ITEMS_URL,
          () =>
            pagedResponse({
              body: [movieListItem(1)],
              page: 3,
              pageCount: 9,
              itemCount: 17,
            }),
        );
        const { reading, whole } = await renderStore(
          filteredItems({ page: 3, ...props }).store,
        );

        expect(await readingOf(reading, 'itemCount')).toBe(17);
        expect(await readingOf(reading, 'pages')).toEqual({
          current: 3,
          total: 9,
        });
        expect(whole).toBeUndefined();
        expect(searches.map((search) => search.get('page'))).toEqual(['3']);
        expect(searches.map((search) => search.get('limit'))).not.toContain(
          String(MAX_PAGE_LIMIT),
        );
      },
    );

    it.each([
      { filter: 'a term', props: { term: 'heretic' } },
      { filter: 'a Hide', props: HIDES_WATCHED },
      { filter: 'both', props: { term: 'heretic', ...HIDES_WATCHED } },
    ])(
      'should read every page at the most a page holds under $filter, whichever page it is given',
      async ({ props }) => {
        const searches = serveTwoPages({
          url: FOREIGN_LIST_ITEMS_URL,
          first: [movieListItem(1)],
          second: [movieListItem(2)],
        });
        const { reading } = await renderStore(
          filteredItems({ page: 3, ...props }).store,
        );

        await readingOf(reading, 'entries');

        expectWholeRead(searches, 2);
      },
    );
  });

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
      const { reading, whole } = await renderStore(
        filteredItems({ ...HIDES_WATCHED, page }).store,
      );

      expect(await shownOf(reading)).toEqual(shown);
      expect(await readingOf(reading, 'pages')).toEqual({
        current: page,
        total: 2,
      });
      expect(await readKnown(assertDefined(whole))).toMatchObject([
        { id: 2 },
        { id: 4 },
        { id: 5 },
      ]);
    },
  );

  it('should keep the items a term matches, from every page of the list', async () => {
    serveTwoPages({
      url: FOREIGN_LIST_ITEMS_URL,
      first: [movieListItem(1), showListItem(2)],
      second: [movieListItem(3)],
    });
    const { reading } = await renderStore(
      filteredItems({ term: 'heretic' }).store,
    );

    expect(await shownOf(reading)).toEqual([1, 3]);
    expect(await readingOf(reading, 'itemCount')).toBe(2);
  });

  describe('a page past the last', () => {
    const serveOnePage = () =>
      servePaged({
        url: FOREIGN_LIST_ITEMS_URL,
        body: [movieListItem(1), movieListItem(2)],
      });

    it('should replace it with the last for a reader of the reading', async () => {
      serveOnePage();
      const { store, replacePage } = filteredItems({
        ...HIDES_WATCHED,
        page: 9,
      });
      const { reading } = await renderStore(store);
      collectStates(reading);

      await waitFor(() => expect(replacePage.mock.calls).toEqual([[1]]));
    });

    it('should replace nothing for a reader of the whole list alone', async () => {
      serveOnePage();
      const { store, replacePage } = filteredItems({
        ...HIDES_WATCHED,
        page: 9,
      });
      const { whole } = await renderStore(store);

      const wholes = collectStates(assertDefined(whole));

      await waitFor(() => expect(wholes.at(-1)).toHaveLength(2));
      await waitNegativeClaim();

      expect(replacePage).not.toHaveBeenCalled();
    });
  });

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
    const { store, replacePage } = filteredItems({ ...HIDES_WATCHED, page: 9 });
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

  it('should read a failed later page as error, and land the view on Retry', async () => {
    const second = vi.fn(() =>
      pagedResponse({ body: [movieListItem(3)], page: 2, pageCount: 2 })
    ).mockImplementationOnce(notFound);
    serveTwoPages({
      url: FOREIGN_LIST_ITEMS_URL,
      first: [movieListItem(1)],
      second,
    });
    const { reading } = await renderStore(filteredItems(HIDES_WATCHED).store);
    const kinds = kindsOf(statusOf(reading));

    const failed = await nextOf(statusOf(reading), 'error');
    failed.retry();

    expect(await shownOf(reading)).toEqual([1, 3]);
    expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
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
        ...filteredItems(HIDES_WATCHED).store(),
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
