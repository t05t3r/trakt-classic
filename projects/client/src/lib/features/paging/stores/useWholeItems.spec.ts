import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { matchesItemTerm } from '$lib/features/media-card/matchesItemTerm.ts';
import { toListItemCard } from '$lib/features/media-card/toListItemCard.ts';
import type { ListItem } from '$lib/requests/models/ListItem.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { HIDES_WATCHED } from '$mocks/data/filters/HIDES_WATCHED.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { server } from '$mocks/server.ts';
import { itemOfType } from '$test/beds/dashboard/itemOfType.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { pagedItemsOf } from '$test/beds/store/pagedItemsOf.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { renderWatchedChange } from '$test/beds/store/renderWatchedChange.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { http } from 'msw';
import type { Observable } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { useWholeItems } from './useWholeItems.ts';

type Items = SectionStatus<ReadonlyArray<ListItem>>;

type WholeItemsProps = {
  values: { items: Items; term: string; page: number; hidden: EyeStates };
  states: Observable<EyeStates>;
  replacePage: (page: number) => void;
};

const MOVIE = itemOfType('movie');

// A list's row `id`, a movie of an id of its own unless given one.
const movie = (
  id: number,
  { movieId = 9000 + id, title = MOVIE.entry.title } = {},
): ListItem => ({
  ...MOVIE,
  id,
  key: `movie-${id}`,
  entry: { ...MOVIE.entry, id: movieId, title },
});
const watched = (id: number, title?: string) =>
  movie(id, { movieId: HERETIC.id, title });

const ready = (data: ReadonlyArray<ListItem>): Items => ({
  kind: 'ready',
  data,
});

const wholeItems = pagedItemsOf(
  (
    { values: { items, term, page, hidden }, states, replacePage }:
      WholeItemsProps,
  ) =>
    useWholeItems({
      items: valueObservable(items),
      matches: matchesItemTerm,
      term,
      page,
      pageSize: 2,
      toCard: toListItemCard,
      toCover: ({ id }) => `/covers/${id}.jpg`,
      states,
      hidden,
      replacePage,
    }).reading,
  { items: ready([]), term: '', page: FIRST_PAGE, ...HIDES_WATCHED },
);

type Reading = ReturnType<ReturnType<typeof wholeItems>['store']>['reading'];

async function shownOf(reading: Reading) {
  const { data } = await nextOf(statusOf(reading), 'ready');

  return data.map(({ entry }) => entry.id);
}

describe('store: useWholeItems', () => {
  it.each([
    { page: 1, shown: [2, 4] },
    { page: 2, shown: [5] },
  ])(
    'should count what the Hide leaves over every page, on page $page of the view',
    async ({ page, shown }) => {
      const items = ready([
        watched(1),
        movie(2),
        watched(3),
        movie(4),
        movie(5),
      ]);
      const { reading } = await renderStore(wholeItems({ items, page }).store);

      expect(await shownOf(reading)).toEqual(shown);
      expect(await readingOf(reading, 'pages')).toEqual({
        current: page,
        total: 2,
      });
      expect(await readingOf(reading, 'itemCount')).toBe(3);
      expect(await readingOf(reading, 'entries')).toMatchObject([
        { id: 2 },
        { id: 4 },
        { id: 5 },
      ]);
    },
  );

  it("should keep the list's first cover, though the Hide takes its item, on a later page too", async () => {
    const items = ready([watched(1), movie(2), movie(3), movie(4)]);
    const { reading } = await renderStore(wholeItems({ items, page: 2 }).store);

    expect(await shownOf(reading)).toEqual([4]);
    expect(await readingOf(reading, 'cover')).toBe('/covers/1.jpg');
  });

  it.each([
    {
      name: 'a view the Hide emptied',
      items: ready([watched(1), watched(2), watched(3)]),
      isEmptiedByHide: true,
    },
    {
      name: 'a list that holds nothing',
      items: ready([]),
      isEmptiedByHide: false,
    },
    {
      name: 'a list read as empty',
      items: EMPTY_STATUS,
      isEmptiedByHide: false,
    },
  ])(
    'should read $name as one empty page of no items, emptied by the Hide: $isEmptiedByHide',
    async ({ items, isEmptiedByHide }) => {
      const { reading } = await renderStore(wholeItems({ items }).store);
      const readings = collectStates(reading);

      await nextOf(statusOf(reading), 'empty');

      expect(readings.at(-1)).toMatchObject({
        isEmptiedByHide,
        pages: { current: 1, total: 1 },
        itemCount: 0,
        entries: [],
      });
    },
  );

  it('should show two entries of one title, and an entry held twice once', async () => {
    const items = ready([
      movie(1, { movieId: 9000 }),
      movie(1, { movieId: 9000 }),
      movie(2, { movieId: 9000 }),
    ]);
    const { reading } = await renderStore(wholeItems({ items }).store);

    expect(await shownOf(reading)).toEqual([1, 2]);
    expect(await readingOf(reading, 'itemCount')).toBe(2);
  });

  it("should carry a dropped show's date on its row", async () => {
    const show = itemOfType('show');
    const items = ready([{ ...show, entry: { ...show.entry, id: DEVS.id } }]);
    const { reading, dropped } = await renderStore(() => ({
      ...wholeItems({ items, hidden: { rated: 'hide' } }).store(),
      dropped: useUser().dropped,
    }));
    await readKnown(dropped);

    const { data } = await nextOf(statusOf(reading), 'ready');

    expect(data.map(({ droppedAt }) => droppedAt)).toEqual([DROPPED_AT]);
  });

  describe('with a term', () => {
    const LAMB = [
      movie(1, { title: 'Heretic' }),
      watched(2, 'Lamb'),
      movie(3, { title: 'The Silence of the Lambs' }),
      movie(4, { title: 'Se7en' }),
      movie(5, { title: 'Lamb Chops' }),
      movie(6, { title: 'Lambada' }),
    ];

    it.each([
      { page: 1, shown: [2, 3] },
      { page: 2, shown: [5, 6] },
    ])(
      'should page, count and cover the matches alone, on page $page',
      async ({ page, shown }) => {
        const { reading } = await renderStore(
          wholeItems({ items: ready(LAMB), term: 'lamb', hidden: {}, page })
            .store,
        );

        expect(await shownOf(reading)).toEqual(shown);
        expect(await readingOf(reading, 'pages')).toEqual({
          current: page,
          total: 2,
        });
        expect(await readingOf(reading, 'itemCount')).toBe(4);
        expect(await readingOf(reading, 'entries')).toMatchObject([
          { id: 2 },
          { id: 3 },
          { id: 5 },
          { id: 6 },
        ]);
        expect(await readingOf(reading, 'cover')).toBe('/covers/2.jpg');
      },
    );

    it('should hide among the matches, the cover still the first match', async () => {
      const { reading } = await renderStore(
        wholeItems({ items: ready(LAMB), term: 'lamb' }).store,
      );

      expect(await shownOf(reading)).toEqual([3, 5]);
      expect(await readingOf(reading, 'itemCount')).toBe(3);
      expect(await readingOf(reading, 'cover')).toBe('/covers/2.jpg');
    });

    it('should read no match as empty, not as emptied by the Hide', async () => {
      const { reading } = await renderStore(
        wholeItems({ items: ready(LAMB), term: 'silo' }).store,
      );
      const readings = collectStates(reading);

      await nextOf(statusOf(reading), 'empty');

      expect(readings.at(-1)).toMatchObject({
        isEmptiedByHide: false,
        pages: { current: 1, total: 1 },
        itemCount: 0,
        cover: undefined,
        entries: [],
      });
    });
  });

  describe('until the view is known', () => {
    it.each<Items>([LOADING_STATUS, FAILED_STATUS])(
      'should pass a $kind list through, with no counts',
      async (items) => {
        const { store, replacePage } = wholeItems({ items, page: 9 });
        const { reading } = await renderStore(store);
        const readings = collectStates(reading);

        await nextOf(statusOf(reading), items.kind);
        await waitNegativeClaim();

        expect(readings.at(-1)).toMatchObject({
          status: { kind: items.kind },
          pages: { current: 9, total: undefined },
          itemCount: undefined,
          cover: undefined,
          entries: undefined,
        });
        expect(replacePage).not.toHaveBeenCalled();
      },
    );

    it('should count nothing while a store the eye needs is held, then replace a page past the last once', async () => {
      const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
      const items = ready([watched(1), movie(2), movie(3), movie(4)]);
      const { store, replacePage } = wholeItems({ items, page: 9 });
      const { reading, waitForLateRequests } = await renderStore(() => ({
        ...store(),
        waitForLateRequests: useWaitForLateRequests(),
      }));
      const readings = collectStates(reading);

      await history.requested;
      await waitNegativeClaim();
      expect(readings.at(-1)).toMatchObject({
        status: { kind: 'loading' },
        pages: { current: 9, total: undefined },
        itemCount: undefined,
        entries: undefined,
        cover: '/covers/1.jpg',
      });
      expect(replacePage).not.toHaveBeenCalled();

      history.release();
      await waitForLateRequests();
      expect(replacePage.mock.calls).toEqual([[2]]);
    });

    it('should count nothing once a store the eye needs fails', async () => {
      server.use(http.get(WATCHED_MOVIES_URL, notFound));
      const items = ready([watched(1), movie(2)]);
      const { reading } = await renderStore(wholeItems({ items }).store);
      const readings = collectStates(reading);

      await nextOf(statusOf(reading), 'error');

      expect(readings.at(-1)).toMatchObject({
        pages: { current: 1, total: undefined },
        itemCount: undefined,
        entries: undefined,
      });
    });
  });

  describe('under a Fade alone whose store is not known', () => {
    const FADES_WATCHED = valueObservable<EyeStates>({ watched: 'fade' });
    const items = ready([
      watched(1),
      movie(2, { title: 'Lamb' }),
      movie(3),
      movie(4, { title: 'Lambada' }),
      movie(5, { title: 'Lamb Chops' }),
    ]);
    const FIGURES = [
      { by: 'no term', term: '', ids: [1, 2, 3, 4, 5], total: 3 },
      { by: 'a term', term: 'lamb', ids: [2, 4, 5], total: 2 },
    ];

    it.each(FIGURES)(
      'should count every match while the store is held, the cards loading, under $by',
      async ({ term, ids, total }) => {
        const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
        const { reading } = await renderStore(
          wholeItems({ items, term, hidden: {} }, FADES_WATCHED).store,
        );
        const readings = collectStates(reading);

        await history.requested;
        await waitNegativeClaim();

        expect(readings.at(-1)).toMatchObject({
          status: { kind: 'loading' },
          pages: { current: 1, total },
          itemCount: ids.length,
          entries: ids.map((id) => ({ id })),
        });
      },
    );

    it.each(FIGURES)(
      'should count every match once the store fails, the cards failed, under $by',
      async ({ term, ids, total }) => {
        server.use(http.get(WATCHED_MOVIES_URL, notFound));
        const { reading } = await renderStore(
          wholeItems({ items, term, hidden: {} }, FADES_WATCHED).store,
        );
        const readings = collectStates(reading);

        await nextOf(statusOf(reading), 'error');

        expect(readings.at(-1)).toMatchObject({
          status: { kind: 'error' },
          pages: { current: 1, total },
          itemCount: ids.length,
          entries: ids.map((id) => ({ id })),
        });
      },
    );

    it('should replace a page past the last once, while the store is held', async () => {
      const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
      const { store, replacePage } = wholeItems(
        { items, hidden: {}, page: 9 },
        FADES_WATCHED,
      );
      const { reading } = await renderStore(store);
      collectStates(reading);

      await history.requested;
      await waitNegativeClaim();

      expect(replacePage.mock.calls).toEqual([[3]]);
    });
  });

  it('should fade by the live states, but hide only by the Hide it was built with', async () => {
    const items = ready([movie(1), movie(2), movie(3)]);
    const { states, statuses, waitForLateRequests } = await renderWatchedChange(
      (values: Parameters<typeof wholeItems>[0], live) =>
        wholeItems({ items, ...values }, live),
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
});
