import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { useListItems } from '$lib/features/lists/stores/useListItems.ts';
import { useDrop } from '$lib/features/media-actions/stores/useDrop.ts';
import { useWatchlist } from '$lib/features/media-actions/stores/useWatchlist.ts';
import { useHistoryItems } from '$lib/features/history/stores/useHistoryItems.ts';
import { PROGRESS_SORTS } from '$lib/features/progress/PROGRESS_SORTS.ts';
import type { ProgressReading } from '$lib/features/progress/ProgressReading.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { watchedShowsProgressQuery } from '$lib/requests/queries/sync/watchedShowsProgressQuery.ts';
import { droppedShowsQuery } from '$lib/requests/queries/users/droppedShowsQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { PROGRESS_PAGE_SIZE } from '$lib/utils/PROGRESS_PAGE_SIZE.ts';
import { HIDES_WATCHED } from '$mocks/data/filters/HIDES_WATCHED.ts';
import { FOREIGN_LIST_BY_ID } from '$mocks/data/lists/FOREIGN_LIST_BY_ID.ts';
import { FOREIGN_LIST_ID_ITEMS_URL } from '$mocks/data/lists/FOREIGN_LIST_ID_ITEMS_URL.ts';
import { OFFICIAL_LIST } from '$mocks/data/lists/OFFICIAL_LIST.ts';
import { OFFICIAL_LIST_ITEMS_URL } from '$mocks/data/lists/OFFICIAL_LIST_ITEMS_URL.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { DEVS_DROP_SHOW } from '$mocks/data/media-actions/DEVS_DROP_SHOW.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { SILO_DROP_SHOW } from '$mocks/data/media-actions/SILO_DROP_SHOW.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { ShowDevsResponseMock } from '$mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { LATEST_WATCHED_AT } from '$mocks/data/sync/LATEST_WATCHED_AT.ts';
import { WatchlistAllResponseMock } from '$mocks/data/sync/response/WatchlistAllResponseMock.ts';
import { WATCHED_PROGRESS_URL } from '$mocks/data/sync/WATCHED_PROGRESS_URL.ts';
import { WATCHLIST_URL } from '$mocks/data/sync/WATCHLIST_URL.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { DROP_URL } from '$mocks/data/users/DROP_URL.ts';
import { DROPPED_URL } from '$mocks/data/users/DROPPED_URL.ts';
import { FAVORITED_SHOWS_URL } from '$mocks/data/users/FAVORITED_SHOWS_URL.ts';
import { HIDE_PROGRESS_URL } from '$mocks/data/users/HIDE_PROGRESS_URL.ts';
import { HiddenSeasonsAllSiloResponseMock } from '$mocks/data/users/response/HiddenSeasonsAllSiloResponseMock.ts';
import { HiddenSeasonsResponseMock } from '$mocks/data/users/response/HiddenSeasonsResponseMock.ts';
import { RESTORE_URL } from '$mocks/data/users/RESTORE_URL.ts';
import { DroppedShowsResponseMock } from '$mocks/data/users/response/DroppedShowsResponseMock.ts';
import { SILO_DROPPED } from '$mocks/data/users/SILO_DROPPED.ts';
import { WATCHED_SHOWS_URL } from '$mocks/data/users/WATCHED_SHOWS_URL.ts';
import { answerDialog } from '$test/beds/dialogs/answerDialog.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdPost } from '$test/beds/request/holdPost.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { movieListItem } from '$test/beds/request/movieListItem.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { showListItem } from '$test/beds/request/showListItem.ts';
import { siloUnderId } from '$test/beds/request/siloUnderId.ts';
import { SILO_COMPLETE_ROW } from '$test/beds/request/SILO_COMPLETE_ROW.ts';
import { watchedProgressRow } from '$test/beds/request/watchedProgressRow.ts';
import { collectStates } from '$test/beds/store/collectStates.ts';
import { pagedItemsOf } from '$test/beds/store/pagedItemsOf.ts';
import { readingOf } from '$test/beds/store/readingOf.ts';
import { readyIdsOf } from '$test/beds/store/readyIdsOf.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { renderWatchedChange } from '$test/beds/store/renderWatchedChange.ts';
import { shownIdsOf } from '$test/beds/store/shownIdsOf.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { map, type Observable } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import {
  type ProgressItemsValues,
  useProgressItems,
} from './useProgressItems.ts';

const WATCHED = {
  view: 'watched',
  sort: assertDefined(PROGRESS_SORTS.watched.at(0)),
} as const;
const DROPPED = {
  view: 'dropped',
  sort: assertDefined(PROGRESS_SORTS.dropped.at(0)),
} as const;

const VALUES: ProgressItemsValues = {
  filters: WATCHED,
  hidden: {},
  term: '',
  show: null,
  list: null,
  page: 1,
};

const OTHER = siloUnderId(99);

// A show of a list that the served progress lacks.
const ADDED_ID = 7;

const SILO_ROW = watchedProgressRow({
  show: ShowSiloResponseMock,
  lastWatchedAt: LATEST_WATCHED_AT,
});

const SILO_STARTED_ROW = watchedProgressRow({
  show: ShowSiloResponseMock,
  lastWatchedAt: LATEST_WATCHED_AT,
  aired: 10,
  completed: 4,
  minutesLeft: 300,
});

const OTHER_COMPLETE_ROW = watchedProgressRow({
  show: OTHER,
  lastWatchedAt: LATEST_WATCHED_AT,
  aired: 8,
  completed: 8,
});

const OTHER_STARTED_ROW = watchedProgressRow({
  show: OTHER,
  lastWatchedAt: LATEST_WATCHED_AT,
  aired: 6,
  completed: 2,
});

const DEVS_ROW = watchedProgressRow({
  show: ShowDevsResponseMock,
  lastWatchedAt: '2025-01-10T10:00:00.000Z',
  aired: 8,
  completed: 5,
  minutesLeft: 150,
});

// Reset for a rewatch.
const DEVS_RESET_ROW = watchedProgressRow({
  show: ShowDevsResponseMock,
  lastWatchedAt: '2025-01-10T10:00:00.000Z',
  aired: 8,
  completed: 0,
});

const DEVS_LATEST_ROW = watchedProgressRow({
  show: ShowDevsResponseMock,
  lastWatchedAt: LATEST_WATCHED_AT,
  aired: 8,
  completed: 5,
});

const progressItems = pagedItemsOf(useProgressItems, VALUES);

describe('store: useProgressItems', () => {
  // The mocks drop Devs.
  it.each([
    { filters: WATCHED, shown: [[SILO.id, undefined]] },
    { filters: DROPPED, shown: [[DEVS.id, DROPPED_AT]] },
  ])(
    'should list the $filters.view shows on the $filters.view view, a dropped one with the date it was dropped',
    async ({ filters, shown }) => {
      servePaged({ url: WATCHED_PROGRESS_URL, body: [DEVS_ROW, SILO_ROW] });
      const { reading } = await renderStore(progressItems({ filters }).store);

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(
        ready.data.map(({ entry, droppedAt }) => [entry.show.id, droppedAt]),
      ).toEqual(shown);
    },
  );

  it.each([
    {
      held: 'the dropped list',
      filters: WATCHED,
      url: DROPPED_URL,
      known: watchedShowsProgressQuery(),
    },
    {
      held: 'the rows',
      filters: WATCHED,
      url: WATCHED_PROGRESS_URL,
      known: droppedShowsQuery({ limit: 1 }),
    },
    {
      held: 'the rows',
      filters: DROPPED,
      url: WATCHED_PROGRESS_URL,
      known: droppedShowsQuery({ limit: 1 }),
    },
  ])(
    'should read loading while $held is not known, then ready, on the $filters.view view',
    async ({ filters, url, known }) => {
      servePaged({ url: WATCHED_PROGRESS_URL, body: [DEVS_ROW, SILO_ROW] });
      const held = holdRequest({ method: 'get', url });
      const { reading, waitForQueriesIdle } = await renderStore(() => ({
        ...progressItems({ filters }).store(),
        waitForQueriesIdle: useWaitForQueriesIdle(),
      }));
      const kinds = kindsOf(statusOf(reading));

      await held.requested;
      await waitForQueriesIdle({ queryKey: [known.queryKey.at(0)] });
      expect(kinds).toEqual(['loading']);

      held.release();
      await nextOf(statusOf(reading), 'ready');
      expect(kinds).toEqual(['loading', 'ready']);
    },
  );

  it.each([
    {
      name: 'the rows',
      filters: WATCHED,
      url: WATCHED_PROGRESS_URL,
      ids: [SILO.id],
    },
    {
      name: 'the dropped list',
      filters: WATCHED,
      url: DROPPED_URL,
      ids: [SILO.id],
    },
    {
      name: 'the rows',
      filters: DROPPED,
      url: WATCHED_PROGRESS_URL,
      ids: [DEVS.id],
    },
  ])(
    'should read a failed read of $name as error, and land the rows on Retry, on the $filters.view view',
    async ({ filters, url, ids }) => {
      servePaged({ url: WATCHED_PROGRESS_URL, body: [DEVS_ROW, SILO_ROW] });
      failOnce(url);
      const { reading } = await renderStore(progressItems({ filters }).store);

      const failed = await nextOf(statusOf(reading), 'error');
      failed.retry();

      expect(await readyIdsOf(reading)).toEqual(ids);
    },
  );

  it('should read no rows as empty', async () => {
    servePaged({ url: WATCHED_PROGRESS_URL, body: [] });
    const { reading } = await renderStore(progressItems({}).store);
    const kinds = kindsOf(statusOf(reading));

    await nextOf(statusOf(reading), 'empty');

    expect(kinds).toEqual(['loading', 'empty']);
  });

  it("should read loading, then a row per show with the show's card, the count and the cover", async () => {
    servePaged({
      url: WATCHED_PROGRESS_URL,
      body: [SILO_ROW],
    });
    const { reading } = await renderStore(progressItems({}).store);
    const kinds = kindsOf(statusOf(reading));

    const ready = await nextOf(statusOf(reading), 'ready');

    expect(kinds).toEqual(['loading', 'ready']);
    expect(ready.data.map(({ card }) => [card.target.type, card.target.id]))
      .toEqual([['show', SILO.id]]);
    expect(await readingOf(reading, 'itemCount')).toBe(1);
    expect(await readingOf(reading, 'cover')).toBe(
      ready.data.at(0)?.entry.show.cover.url.full,
    );
  });

  it.each([{ filters: WATCHED }, { filters: DROPPED }])(
    'should clamp a page past the last, on the $filters.view view',
    async ({ filters }) => {
      servePaged({ url: WATCHED_PROGRESS_URL, body: [DEVS_ROW, SILO_ROW] });
      const { store, replacePage } = progressItems({ filters, page: 3 });
      const { reading } = await renderStore(store);
      const kinds = kindsOf(statusOf(reading));

      await vi.waitFor(() => expect(replacePage).toHaveBeenCalledWith(1));

      expect(kinds).toEqual(['loading']);
    },
  );

  it('should list only the show it narrows to, and sum the header over that row', async () => {
    servePaged({
      url: WATCHED_PROGRESS_URL,
      body: [OTHER_COMPLETE_ROW, SILO_STARTED_ROW],
    });
    const { reading } = await renderStore(
      progressItems({ show: SILO.id }).store,
    );

    expect(await readyIdsOf(reading)).toEqual([SILO.id]);
    expect(await readingOf(reading, 'stats')).toEqual({
      completed: 4,
      aired: 10,
      minutesLeft: 300,
      shows: 1,
    });
  });

  describe('narrowed to a term', () => {
    const NO_STATS = { completed: 0, aired: 0, minutesLeft: 0, shows: 0 };

    const serveRows = (...body: ReadonlyArray<object>) => {
      servePaged({ url: DROPPED_URL, body: [] });
      servePaged({ url: WATCHED_PROGRESS_URL, body: [...body] });
    };

    it('should list only the shows whose title matches, and count and sum them', async () => {
      serveRows(SILO_STARTED_ROW, DEVS_ROW);
      const { reading } = await renderStore(
        progressItems({ term: 'DEV' }).store,
      );

      expect(await readyIdsOf(reading)).toEqual([DEVS.id]);
      expect(await readingOf(reading, 'itemCount')).toBe(1);
      expect(await readingOf(reading, 'stats')).toEqual({
        completed: 5,
        aired: 8,
        minutesLeft: 150,
        shows: 1,
      });
    });

    it('should read a term that matches no show as empty, with nothing summed', async () => {
      serveRows(SILO_STARTED_ROW, DEVS_ROW);
      const { reading } = await renderStore(
        progressItems({ term: 'lamb' }).store,
      );

      await nextOf(statusOf(reading), 'empty');

      expect(await readingOf(reading, 'stats')).toEqual(NO_STATS);
    });

    it.each(['next_episode', 'last_episode'])(
      'should leave out a show whose %s alone matches',
      async (key) => {
        serveRows({
          ...SILO_STARTED_ROW,
          progress: {
            ...SILO_STARTED_ROW.progress,
            [key]: { ...EpisodeSiloResponseMock, title: 'Devs' },
          },
        }, DEVS_ROW);
        const { reading } = await renderStore(
          progressItems({ term: 'devs' }).store,
        );

        expect(await readyIdsOf(reading)).toEqual([DEVS.id]);
      },
    );

    it('should list and sum the matches a Hide leaves', async () => {
      serveRows(SILO_STARTED_ROW, OTHER_COMPLETE_ROW, DEVS_ROW);
      const { reading } = await renderStore(
        progressItems({ term: 'silo', ...HIDES_WATCHED }).store,
      );

      expect(await readyIdsOf(reading)).toEqual([SILO.id]);
      expect(await readingOf(reading, 'stats')).toEqual({
        completed: 4,
        aired: 10,
        minutesLeft: 300,
        shows: 1,
      });
    });

    it('should read a term and a show that keep no row together as empty', async () => {
      serveRows(SILO_STARTED_ROW, DEVS_ROW);
      const { reading } = await renderStore(
        progressItems({ term: 'devs', show: SILO.id }).store,
      );

      await nextOf(statusOf(reading), 'empty');

      expect(await readingOf(reading, 'stats')).toEqual(NO_STATS);
    });

    it.each([
      { shown: 'a served show', term: 'silo', ids: [SILO.id] },
      { shown: 'a show never started', term: 'alpha', ids: [ADDED_ID] },
    ])(
      'should list $shown of a list that matches, and no other',
      async ({ term, ids }) => {
        serveRows(SILO_ROW, DEVS_ROW);
        servePaged({
          url: FOREIGN_LIST_ID_ITEMS_URL,
          body: [
            showListItem(SILO.id),
            showListItem(ADDED_ID, { title: 'Alpha' }),
          ],
        });
        const { reading } = await renderStore(
          progressItems({ term, list: FOREIGN_LIST_BY_ID }).store,
        );

        expect(await readyIdsOf(reading)).toEqual(ids);
      },
    );
  });

  describe('narrowed to a list', () => {
    // A movie that shares the other show's trakt id lists no show.
    const LISTED = [showListItem(SILO.id), movieListItem(OTHER.ids.trakt)];

    const serveRows = () =>
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [SILO_ROW, OTHER_COMPLETE_ROW],
      });

    const serveLists = () => {
      servePaged({ url: FOREIGN_LIST_ID_ITEMS_URL, body: LISTED });
      servePaged({ url: OFFICIAL_LIST_ITEMS_URL, body: LISTED });
    };

    it.each(
      [
        { name: 'a personal list', list: FOREIGN_LIST_BY_ID },
        { name: 'an official list', list: OFFICIAL_LIST },
        { name: 'the watchlist', list: 'watchlist' },
        { name: 'the favorites', list: 'favorites' },
      ] as const,
    )('should list only the shows $name holds', async ({ list }) => {
      serveRows();
      serveLists();
      const { reading } = await renderStore(progressItems({ list }).store);

      expect(await readyIdsOf(reading)).toEqual([SILO.id]);
    });

    it('should read a show the list does not hold as empty', async () => {
      serveRows();
      servePaged({ url: FOREIGN_LIST_ID_ITEMS_URL, body: LISTED });
      const { reading } = await renderStore(
        progressItems({ list: FOREIGN_LIST_BY_ID, show: OTHER.ids.trakt })
          .store,
      );

      expect(await nextOf(statusOf(reading), 'empty')).toEqual({
        kind: 'empty',
      });
    });

    it('should read a list that holds none of the rows as empty', async () => {
      serveRows();
      servePaged({
        url: FOREIGN_LIST_ID_ITEMS_URL,
        body: [movieListItem(SILO.id)],
      });
      const { reading } = await renderStore(
        progressItems({ list: FOREIGN_LIST_BY_ID }).store,
      );
      const kinds = kindsOf(statusOf(reading));

      await nextOf(statusOf(reading), 'empty');

      expect(kinds).toEqual(['loading', 'empty']);
    });

    it.each([
      {
        name: "the list's shows",
        url: FOREIGN_LIST_ID_ITEMS_URL,
        body: LISTED,
      },
      { name: 'the hidden seasons', url: HIDE_PROGRESS_URL, body: [] },
    ])(
      'should read loading while $name are not known, then ready',
      async ({ url, body }) => {
        serveRows();
        serveLists();
        const held = holdRequest({
          method: 'get',
          url,
          answer: () => pagedResponse({ body }),
        });
        const { reading, waitForQueriesIdle } = await renderStore(() => ({
          ...progressItems({ list: FOREIGN_LIST_BY_ID }).store(),
          waitForQueriesIdle: useWaitForQueriesIdle(),
        }));
        const kinds = kindsOf(statusOf(reading));

        await held.requested;
        await waitForQueriesIdle({
          queryKey: [watchedShowsProgressQuery().queryKey.at(0)],
        });
        expect(kinds).toEqual(['loading']);

        held.release();
        expect(await readyIdsOf(reading)).toEqual([SILO.id]);
        expect(kinds).toEqual(['loading', 'ready']);
      },
    );

    it.each(
      [
        {
          name: 'a personal list',
          list: FOREIGN_LIST_BY_ID,
          url: FOREIGN_LIST_ID_ITEMS_URL,
        },
        {
          name: 'an official list',
          list: OFFICIAL_LIST,
          url: OFFICIAL_LIST_ITEMS_URL,
        },
        {
          name: 'the hidden seasons under a list',
          list: FOREIGN_LIST_BY_ID,
          url: HIDE_PROGRESS_URL,
        },
        { name: 'the watchlist', list: 'watchlist', url: WATCHLIST_URL },
        { name: 'the favorites', list: 'favorites', url: FAVORITED_SHOWS_URL },
      ] as const,
    )(
      'should read a failed read of $name as error, and land the rows on Retry',
      async ({ list, url }) => {
        serveRows();
        serveLists();
        failOnce(url);
        const { reading } = await renderStore(progressItems({ list }).store);

        const failed = await nextOf(statusOf(reading), 'error');
        failed.retry();

        expect(await readyIdsOf(reading)).toEqual([SILO.id]);
      },
    );

    describe('with shows the served progress lacks', () => {
      const serveSiloRow = () =>
        servePaged({ url: WATCHED_PROGRESS_URL, body: [SILO_ROW] });

      const serveListed = (...items: ReadonlyArray<object>) =>
        servePaged({ url: FOREIGN_LIST_ID_ITEMS_URL, body: [...items] });

      const foreignList = (values: Partial<ProgressItemsValues> = {}) =>
        progressItems({ list: FOREIGN_LIST_BY_ID, ...values });

      const addedFlagsOf = async (reading: Observable<ProgressReading>) => {
        const ready = await nextOf(statusOf(reading), 'ready');

        return ready.data.map(({ entry }) => [entry.show.id, entry.isAdded]);
      };

      it.each(
        [
          {
            name: 'a personal list',
            list: FOREIGN_LIST_BY_ID,
            url: FOREIGN_LIST_ID_ITEMS_URL,
          },
          {
            name: 'an official list',
            list: OFFICIAL_LIST,
            url: OFFICIAL_LIST_ITEMS_URL,
          },
        ] as const,
      )(
        'should add an unstarted row for a show of $name, counted and summed',
        async ({ list, url }) => {
          servePaged({ url: WATCHED_PROGRESS_URL, body: [SILO_STARTED_ROW] });
          servePaged({
            url,
            body: [
              showListItem(ADDED_ID, { aired_episodes: 6, total_runtime: 200 }),
              showListItem(SILO.id),
            ],
          });
          const { reading } = await renderStore(progressItems({ list }).store);

          expect(await addedFlagsOf(reading))
            .toEqual([[SILO.id, undefined], [ADDED_ID, true]]);
          expect(await readingOf(reading, 'itemCount')).toBe(2);
          expect(await readingOf(reading, 'stats')).toEqual({
            completed: 4,
            aired: 16,
            minutesLeft: 500,
            shows: 2,
          });
        },
      );

      it('should page the added rows with the served ones', async () => {
        serveSiloRow();
        serveListed(
          ...Array.from(
            { length: PROGRESS_PAGE_SIZE },
            (_, index) => showListItem(index + 1),
          ),
          showListItem(SILO.id),
        );
        const { reading } = await renderStore(foreignList({ page: 2 }).store);

        expect(await readyIdsOf(reading)).toEqual([PROGRESS_PAGE_SIZE]);
        expect(await readingOf(reading, 'pages')).toEqual({
          current: 2,
          total: 2,
        });
      });

      it('should read loading until every page of the list lands, then add the last page', async () => {
        serveSiloRow();
        const second = holdResponse(() =>
          pagedResponse({
            body: [showListItem(ADDED_ID)],
            page: 2,
            pageCount: 2,
          })
        );
        serveTwoPages({
          url: FOREIGN_LIST_ID_ITEMS_URL,
          first: [showListItem(SILO.id)],
          second: second.answer,
        });
        const { reading } = await renderStore(foreignList().store);
        const kinds = kindsOf(statusOf(reading));

        await second.requested;
        await waitNegativeClaim();
        expect(kinds).toEqual(['loading']);

        second.release();
        expect(await readyIdsOf(reading)).toEqual([SILO.id, ADDED_ID]);
      });

      describe('under each sort', () => {
        // Every value of the added show lies between two served shows', but for the ones only a watch gives.
        // Each sort orders the rows its own way, so the order shows which one ran.
        const ALPHA_ROW = watchedProgressRow({
          show: siloUnderId(1, {
            title: 'Alpha',
            first_aired: '2021-01-01T00:00:00.000Z',
            last_aired: '2022-06-01T00:00:00.000Z',
            votes: 40,
            runtime: 20,
          }),
          lastWatchedAt: '2025-01-10T10:00:00.000Z',
          aired: 19,
          completed: 9,
          minutesLeft: 200,
          plays: 9,
        });
        const CHARLIE_ROW = watchedProgressRow({
          show: siloUnderId(3, {
            title: 'Charlie',
            first_aired: '2019-01-01T00:00:00.000Z',
            last_aired: '2025-06-01T00:00:00.000Z',
            votes: 10,
            runtime: 60,
          }),
          lastWatchedAt: '2025-01-20T10:00:00.000Z',
          aired: 32,
          completed: 20,
          minutesLeft: 720,
          plays: 20,
        });
        const DELTA_ROW = watchedProgressRow({
          show: siloUnderId(4, {
            title: 'Delta',
            first_aired: '2022-01-01T00:00:00.000Z',
            last_aired: '2024-06-01T00:00:00.000Z',
            votes: 30,
            runtime: 30,
          }),
          lastWatchedAt: '2025-01-05T10:00:00.000Z',
          aired: 16,
          completed: 12,
          minutesLeft: 120,
          plays: 12,
        });
        const ADDED = showListItem(2, {
          title: 'The Bravo',
          first_aired: '2020-01-01T00:00:00.000Z',
          last_aired: '2023-06-01T00:00:00.000Z',
          votes: 20,
          runtime: 40,
          aired_episodes: 6,
          total_runtime: 240,
        });

        it.each(
          [
            // The URL's direction, which Watched Date inverts.
            { by: 'added', asc: [3, 1, 4, 2], desc: [4, 1, 3, 2] },
            { by: 'title', asc: [1, 2, 3, 4], desc: [4, 3, 2, 1] },
            { by: 'released', asc: [1, 2, 4, 3], desc: [3, 4, 2, 1] },
            { by: 'premiered', asc: [3, 2, 1, 4], desc: [4, 1, 2, 3] },
            { by: 'popularity', asc: [3, 2, 4, 1], desc: [1, 4, 2, 3] },
            { by: 'episodes', asc: [4, 2, 1, 3], desc: [3, 1, 2, 4] },
            { by: 'time', asc: [4, 1, 2, 3], desc: [3, 2, 1, 4] },
            { by: 'plays', asc: [2, 1, 4, 3], desc: [3, 4, 1, 2] },
            { by: 'runtime', asc: [1, 4, 2, 3], desc: [3, 2, 4, 1] },
          ] as const,
        )(
          'should place the added row among the served ones by $by, both ways',
          async ({ by, asc, desc }) => {
            servePaged({
              url: WATCHED_PROGRESS_URL,
              body: [ALPHA_ROW, CHARLIE_ROW, DELTA_ROW],
            });
            serveListed(
              ADDED,
              showListItem(1),
              showListItem(3),
              showListItem(4),
            );
            const { ascending, descending } = await renderStore(() => ({
              ascending: foreignList({
                filters: { view: 'watched', sort: { by, how: 'asc' } },
              }).store().reading,
              descending: foreignList({
                filters: { view: 'watched', sort: { by, how: 'desc' } },
              }).store().reading,
            }));

            expect(await readyIdsOf(ascending)).toEqual(asc);
            expect(await readyIdsOf(descending)).toEqual(desc);
          },
        );
      });

      it.each([
        {
          name: 'has no aired episode',
          items: [showListItem(ADDED_ID, { aired_episodes: 0 })],
        },
        {
          name: 'gives no count of aired episodes',
          items: [showListItem(ADDED_ID, { aired_episodes: undefined })],
        },
        { name: 'is dropped', items: [showListItem(DEVS.id)] },
        {
          name: 'the list holds only through a season and an episode',
          items: WatchlistAllResponseMock
            .filter(({ type }) => type === 'season' || type === 'episode')
            .map((item) => ({ ...item, show: siloUnderId(ADDED_ID) })),
        },
      ])('should add no row for a show that $name', async ({ items }) => {
        serveSiloRow();
        serveListed(showListItem(SILO.id), ...items);
        const { reading } = await renderStore(foreignList().store);

        expect(await readyIdsOf(reading)).toEqual([SILO.id]);
      });

      it('should add no row for a show that hides a season', async () => {
        servePaged({ url: WATCHED_PROGRESS_URL, body: [OTHER_COMPLETE_ROW] });
        servePaged({ url: HIDE_PROGRESS_URL, body: HiddenSeasonsResponseMock });
        serveListed(showListItem(SILO.id), showListItem(OTHER.ids.trakt));
        const { reading } = await renderStore(foreignList().store);

        expect(await readyIdsOf(reading)).toEqual([OTHER.ids.trakt]);
      });

      it.each([
        { name: 'served', served: [SILO_ROW, OTHER_COMPLETE_ROW] },
        { name: 'never started', served: [OTHER_COMPLETE_ROW] },
      ])(
        'should take the row of a $name show off while its Drop is pending',
        async ({ served }) => {
          servePaged({ url: WATCHED_PROGRESS_URL, body: served });
          serveListed(showListItem(SILO.id), showListItem(OTHER.ids.trakt));
          const dropping = holdPost(DROP_URL);
          const { reading, drop } = await renderStore(() => ({
            ...foreignList().store(),
            drop: useDrop(SILO_DROP_SHOW).drop,
          }));
          const shown = shownIdsOf(reading);
          await nextOf(statusOf(reading), 'ready');
          expect(shown.at(-1)).toHaveLength(2);

          const dropped = drop();
          await dropping.requested;

          expect(shown.at(-1)).toEqual([OTHER.ids.trakt]);

          dropping.release();
          await dropped;
        },
      );

      it.each(['watchlist', 'favorites'] as const)(
        'should add no row under the %s',
        async (list) => {
          servePaged({ url: WATCHED_PROGRESS_URL, body: [] });
          const { reading } = await renderStore(progressItems({ list }).store);

          expect(await nextOf(statusOf(reading), 'empty')).toEqual({
            kind: 'empty',
          });
        },
      );

      it('should give a show the list holds twice one row', async () => {
        serveSiloRow();
        serveListed(showListItem(ADDED_ID), showListItem(ADDED_ID));
        const { reading } = await renderStore(foreignList().store);

        expect(await readyIdsOf(reading)).toEqual([ADDED_ID]);
      });

      it('should keep a complete served show off under Hide, and the added row on', async () => {
        servePaged({ url: WATCHED_PROGRESS_URL, body: [OTHER_COMPLETE_ROW] });
        serveListed(showListItem(OTHER.ids.trakt), showListItem(ADDED_ID));
        const { reading } = await renderStore(
          foreignList(HIDES_WATCHED).store,
        );

        expect(await readyIdsOf(reading)).toEqual([ADDED_ID]);
      });

      it('should keep an added show off under Hide Not Watched, and the started rows on', async () => {
        serveSiloRow();
        serveListed(showListItem(SILO.id), showListItem(ADDED_ID));
        const { reading } = await renderStore(
          foreignList({ hidden: { unwatched: 'hide' } }).store,
        );

        expect(await readyIdsOf(reading)).toEqual([SILO.id]);
      });

      it('should narrow the rows to an added show', async () => {
        serveSiloRow();
        serveListed(showListItem(SILO.id), showListItem(ADDED_ID));
        const { reading } = await renderStore(
          foreignList({ show: ADDED_ID }).store,
        );

        expect(await readyIdsOf(reading)).toEqual([ADDED_ID]);
      });

      it('should have no row for a show whose last season was hidden, once both reads land', async () => {
        servePaged({
          url: WATCHED_PROGRESS_URL,
          body: [SILO_ROW, OTHER_COMPLETE_ROW],
        });
        serveListed(showListItem(SILO.id), showListItem(OTHER.ids.trakt));
        const { reading, invalidate, waitForLateRequests } = await renderStore(
          () => ({
            ...foreignList().store(),
            ...useInvalidator(),
            waitForLateRequests: useWaitForLateRequests(),
          }),
        );
        const shown = shownIdsOf(reading);
        await nextOf(statusOf(reading), 'ready');
        expect(shown.at(-1)).toEqual([SILO.id, OTHER.ids.trakt]);

        servePaged({ url: WATCHED_PROGRESS_URL, body: [OTHER_COMPLETE_ROW] });
        servePaged({
          url: HIDE_PROGRESS_URL,
          body: HiddenSeasonsAllSiloResponseMock,
        });
        await invalidate(InvalidateAction.HideProgress);
        await waitForLateRequests();

        expect(shown.at(-1)).toEqual([OTHER.ids.trakt]);
      });

      it('should turn an added row into the served one once its show is watchlisted', async () => {
        serveSiloRow();
        serveListed(showListItem(SILO.id), showListItem(ADDED_ID));
        const { reading, add, waitForLateRequests } = await renderStore(() => ({
          ...foreignList().store(),
          add: useWatchlist({ type: 'show', id: ADDED_ID }).add,
          waitForLateRequests: useWaitForLateRequests(),
        }));
        // Kept subscribed, as the page keeps it, so the write refetches the rows.
        collectStates(reading);
        expect(await addedFlagsOf(reading))
          .toEqual([[SILO.id, undefined], [ADDED_ID, true]]);

        servePaged({
          url: WATCHED_PROGRESS_URL,
          body: [
            SILO_ROW,
            watchedProgressRow({
              show: siloUnderId(ADDED_ID),
              lastWatchedAt: null,
            }),
          ],
        });
        await add();
        await waitForLateRequests();

        expect(await addedFlagsOf(reading))
          .toEqual([[SILO.id, undefined], [ADDED_ID, undefined]]);
      });

      it("should share one read with an official List page's first page of shows by rank", async () => {
        serveSiloRow();
        servePaged({
          url: OFFICIAL_LIST_ITEMS_URL,
          body: [showListItem(SILO.id)],
        });

        const requests = await captureRequests(async () => {
          const { progress, listPage, waitForLateRequests } = await renderStore(
            () => ({
              progress: progressItems({ list: OFFICIAL_LIST }).store().reading,
              listPage: useListItems({
                list: OFFICIAL_LIST,
                params: {
                  states: valueObservable({}),
                  replacePage: vi.fn(),
                },
                values: {
                  sort: { by: 'rank', how: 'asc' },
                  type: 'show',
                  genre: null,
                  hidden: {},
                  term: '',
                  page: 1,
                },
              }).reading,
              waitForLateRequests: useWaitForLateRequests(),
            }),
          );

          await Promise.all([
            readyIdsOf(progress),
            nextOf(statusOf(listPage), 'ready'),
          ]);
          await waitForLateRequests();
        }, { pathIncludes: `/lists/${OFFICIAL_LIST.id}/items` });

        expect(requests).toEqual([
          `GET /lists/${OFFICIAL_LIST.id}/items/shows/rank/asc`,
        ]);
      });
    });
  });

  it.each(
    [
      { states: { watched: 'fade' }, faded: [false, true] },
      { states: { watched: 'hide' }, faded: [false, false] },
      { states: {}, faded: [false, false] },
    ] as const,
  )(
    'should fade the complete rows only under fade, under $states',
    async ({ states, faded }) => {
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [SILO_STARTED_ROW, OTHER_COMPLETE_ROW],
      });
      const { reading } = await renderStore(
        progressItems({}, valueObservable(states)).store,
      );

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.map(({ isFaded }) => isFaded)).toEqual(faded);
    },
  );

  it.each(
    [
      {
        ...HIDES_WATCHED,
        ids: [SILO.id],
        stats: { completed: 4, aired: 10, minutesLeft: 300, shows: 1 },
      },
      {
        hidden: {},
        ids: [SILO.id, OTHER.ids.trakt],
        stats: { completed: 12, aired: 18, minutesLeft: 300, shows: 2 },
      },
    ] as const,
  )(
    'should leave the complete rows out of the rows, the count and the sums only when it hides them, under $hidden',
    async ({ hidden, ids, stats }) => {
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [SILO_STARTED_ROW, OTHER_COMPLETE_ROW],
      });
      const { reading } = await renderStore(
        progressItems({ hidden }).store,
      );

      expect(await readyIdsOf(reading)).toEqual(ids);
      expect(await readingOf(reading, 'itemCount')).toBe(ids.length);
      expect(await readingOf(reading, 'stats')).toEqual(stats);
    },
  );

  it('should read rows that are all complete as empty when it hides them', async () => {
    servePaged({ url: WATCHED_PROGRESS_URL, body: [OTHER_COMPLETE_ROW] });
    const { reading } = await renderStore(
      progressItems(HIDES_WATCHED).store,
    );

    expect(await nextOf(statusOf(reading), 'empty')).toEqual({ kind: 'empty' });
    expect(await readingOf(reading, 'isEmptiedByHide')).toBe(true);
  });

  it.each([
    { filters: WATCHED, body: [] },
    { filters: DROPPED, body: [SILO_COMPLETE_ROW] },
  ])(
    'should not put an empty $filters.view view down to the Hide when it held nothing before',
    async ({ filters, body }) => {
      servePaged({ url: WATCHED_PROGRESS_URL, body });
      const { reading } = await renderStore(
        progressItems({ filters, ...HIDES_WATCHED }).store,
      );

      await nextOf(statusOf(reading), 'empty');

      expect(await readingOf(reading, 'isEmptiedByHide')).toBe(false);
    },
  );

  // The history holds every episode of Devs, some of Silo and none of the other show.
  it.each<{ states: EyeStates; matched: ReadonlyArray<number> }>([
    { states: { watched: 'fade' }, matched: [OTHER.ids.trakt] },
    { states: { watching: 'fade' }, matched: [SILO.id, DEVS.id] },
    { states: { unwatched: 'fade' }, matched: [] },
    { states: { dropped: 'fade' }, matched: [] },
    { states: { watchlisted: 'fade' }, matched: [SILO.id] },
    { states: { rated: 'fade' }, matched: [SILO.id] },
    { states: { unreleased: 'fade' }, matched: [] },
    {
      states: { watched: 'fade', rated: 'fade' },
      matched: [SILO.id, OTHER.ids.trakt],
    },
  ])(
    'should fade $matched under $states, and hide them once those states are hidden',
    async ({ states, matched }) => {
      servePaged({ url: DROPPED_URL, body: [] });
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [SILO_STARTED_ROW, OTHER_COMPLETE_ROW, DEVS_RESET_ROW],
      });
      const ids = [SILO.id, OTHER.ids.trakt, DEVS.id];
      const hidden = Object.fromEntries(
        Object.keys(states).map((state) => [state, 'hide']),
      );
      const { fading, hiding } = await renderStore(() => ({
        fading: progressItems({}, valueObservable(states)).store().reading,
        hiding: progressItems({ hidden }).store().reading,
      }));

      const faded = await nextOf(statusOf(fading), 'ready');

      expect(faded.data.map(({ entry, isFaded }) => [entry.show.id, isFaded]))
        .toEqual(ids.map((id) => [id, matched.includes(id)]));
      expect(await readyIdsOf(hiding)).toEqual(
        ids.filter((id) => !matched.includes(id)),
      );
    },
  );

  it('should hide a row that its values hide and the live states fade', async () => {
    servePaged({
      url: WATCHED_PROGRESS_URL,
      body: [SILO_STARTED_ROW, OTHER_COMPLETE_ROW],
    });
    const { reading } = await renderStore(
      progressItems(
        HIDES_WATCHED,
        valueObservable({ watched: 'fade' }),
      ).store,
    );

    expect(await readyIdsOf(reading)).toEqual([SILO.id]);
  });

  it('should list the rows under Watched alone with no request for the history', async () => {
    servePaged({
      url: WATCHED_PROGRESS_URL,
      body: [SILO_STARTED_ROW, OTHER_COMPLETE_ROW],
    });
    const { reading, waitForLateRequests } = await renderStore(() => ({
      ...progressItems(
        HIDES_WATCHED,
        valueObservable({ watched: 'hide' }),
      ).store(),
      waitForLateRequests: useWaitForLateRequests(),
    }));

    const requests = await captureRequests(async () => {
      expect(await readyIdsOf(reading)).toEqual([SILO.id]);
      await waitForLateRequests();
    }, { pathIncludes: '/users/me/watched/' });

    expect(requests).toEqual([]);
  });

  it.each(['watching', 'unwatched'] as const)(
    'should read loading, with no sums, under %s until the history is known',
    async (state) => {
      servePaged({ url: WATCHED_PROGRESS_URL, body: [OTHER_COMPLETE_ROW] });
      const history = holdRequest({ method: 'get', url: WATCHED_SHOWS_URL });
      const { reading, waitForLateRequests } = await renderStore(() => ({
        ...progressItems({ hidden: { [state]: 'hide' } }).store(),
        waitForLateRequests: useWaitForLateRequests(),
      }));
      const kinds = kindsOf(statusOf(reading));
      const stats = collectStates(reading.pipe(map(({ stats }) => stats)));

      await history.requested;
      await waitNegativeClaim();
      expect(kinds).not.toContain('ready');
      expect(stats.at(-1)).toBeUndefined();
      history.release();
      await waitForLateRequests();

      expect(kinds.at(-1)).toBe('ready');
      expect(stats.at(-1)).toMatchObject({ shows: 1 });
    },
  );

  it('should request the first page whatever page the list is at', async () => {
    const searches = recordSearches(WATCHED_PROGRESS_URL, []);
    const { reading } = await renderStore(progressItems({ page: 3 }).store);

    await readingOf(reading, 'entries');

    expect(searches.map((search) => search.get('page'))).toEqual(['1']);
  });

  it('should leave a dropped show and a show whose Drop is pending, or kept after a failed refetch, out of the rows and the sums', async () => {
    servePaged({
      url: WATCHED_PROGRESS_URL,
      body: [DEVS_LATEST_ROW, SILO_COMPLETE_ROW, OTHER_STARTED_ROW],
    });
    const rows = holdRequest({ method: 'get', url: WATCHED_PROGRESS_URL });
    const dropping = holdPost(DROP_URL);
    const { reading, drop, waitForLateRequests } = await renderStore(() => ({
      ...progressItems({}).store(),
      drop: useDrop(SILO_DROP_SHOW).drop,
      waitForLateRequests: useWaitForLateRequests(),
    }));
    const shown = shownIdsOf(reading);

    const dropped = drop();
    await dropping.requested;
    rows.release();

    expect(await readyIdsOf(reading)).toEqual([OTHER.ids.trakt]);
    expect(await readingOf(reading, 'stats')).toEqual({
      completed: 2,
      aired: 6,
      minutesLeft: 0,
      shows: 1,
    });

    failOnce(DROPPED_URL);
    dropping.release();
    expect(await dropped).toBe(true);
    await waitForLateRequests();

    expect(shown.at(-1)).toEqual([OTHER.ids.trakt]);
    expect(await readingOf(reading, 'stats')).toEqual({
      completed: 2,
      aired: 6,
      minutesLeft: 0,
      shows: 1,
    });
  });

  it('should list a dropped show whose Restore is pending, and sum it', async () => {
    servePaged({
      url: WATCHED_PROGRESS_URL,
      body: [DEVS_LATEST_ROW, OTHER_STARTED_ROW],
    });
    const rows = holdRequest({ method: 'get', url: WATCHED_PROGRESS_URL });
    const restoring = holdPost(RESTORE_URL);
    const { reading, restore } = await renderStore(() => ({
      ...progressItems({}).store(),
      restore: useDrop(DEVS_DROP_SHOW).restore,
    }));

    const restored = restore();
    await answerDialog('Restore this show?', 'Yes, restore it!');
    await restoring.requested;
    rows.release();

    expect(await readyIdsOf(reading)).toEqual([DEVS.id, OTHER.ids.trakt]);
    expect(await readingOf(reading, 'stats')).toEqual({
      completed: 7,
      aired: 14,
      minutesLeft: 0,
      shows: 2,
    });

    restoring.release();
    await restored;
  });

  describe('with shows never watched among the rows', () => {
    const ROWS = [
      watchedProgressRow({ show: siloUnderId(1), lastWatchedAt: null }),
      watchedProgressRow({
        show: siloUnderId(2),
        lastWatchedAt: '2025-01-20T10:00:00.000Z',
      }),
      watchedProgressRow({
        show: siloUnderId(3),
        lastWatchedAt: '2025-01-10T10:00:00.000Z',
      }),
      watchedProgressRow({ show: siloUnderId(4), lastWatchedAt: null }),
      watchedProgressRow({
        show: siloUnderId(5),
        lastWatchedAt: LATEST_WATCHED_AT,
      }),
    ];

    it.each(
      [
        { direction: 'asc', ids: [5, 2, 3, 1, 4] },
        { direction: 'desc', ids: [3, 2, 5, 1, 4] },
      ] as const,
    )(
      'should list them after the dated rows, in served order, under Watched Date $direction',
      async ({ direction, ids }) => {
        servePaged({ url: WATCHED_PROGRESS_URL, body: ROWS });
        const { reading } = await renderStore(
          progressItems({
            filters: {
              view: 'watched',
              sort: { by: 'added', how: direction },
            },
          }).store,
        );

        expect(await readyIdsOf(reading)).toEqual(ids);
      },
    );

    it('should keep the served order of rows equal under another sort', async () => {
      servePaged({ url: WATCHED_PROGRESS_URL, body: ROWS });
      const { reading } = await renderStore(
        progressItems({
          filters: { view: 'watched', sort: { by: 'title', how: 'asc' } },
        }).store,
      );

      expect(await readyIdsOf(reading)).toEqual([1, 2, 3, 4, 5]);
    });
  });

  it.each(
    [
      { direction: 'asc', ids: [DEVS.id, SILO.id] },
      { direction: 'desc', ids: [SILO.id, DEVS.id] },
    ] as const,
  )(
    'should reorder the rows served by the sort it is given, under Title $direction',
    async ({ direction, ids }) => {
      servePaged({ url: DROPPED_URL, body: [] });
      const devs = watchedProgressRow({
        show: ShowDevsResponseMock,
        lastWatchedAt: LATEST_WATCHED_AT,
      });
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: direction === 'asc' ? [SILO_ROW, devs] : [devs, SILO_ROW],
      });
      const { reading } = await renderStore(
        progressItems({
          filters: { view: 'watched', sort: { by: 'title', how: direction } },
        }).store,
      );

      expect(await readyIdsOf(reading)).toEqual(ids);
    },
  );

  it('should give a show served on two pages one row', async () => {
    serveTwoPages({
      url: WATCHED_PROGRESS_URL,
      first: [SILO_ROW],
      second: [
        SILO_ROW,
        watchedProgressRow({
          show: OTHER,
          lastWatchedAt: LATEST_WATCHED_AT,
        }),
      ],
    });
    const { reading } = await renderStore(progressItems({}).store);

    expect(await readyIdsOf(reading)).toEqual([SILO.id, OTHER.ids.trakt]);
  });

  it.each<{ name: string; values: Partial<ProgressItemsValues> }>([
    { name: 'at the default view', values: {} },
    {
      name: 'under another sort and Hide',
      values: {
        filters: { view: 'watched', sort: { by: 'title', how: 'desc' } },
        ...HIDES_WATCHED,
      },
    },
  ])(
    "should share one read with History's Shows view $name",
    async ({ values }) => {
      const searches = recordSearches(WATCHED_PROGRESS_URL, []);
      const { progress, history, waitForLateRequests } = await renderStore(
        () => ({
          progress: progressItems(values).store().reading,
          history: useHistoryItems({
            values: {
              type: 'shows',
              item: null,
              genres: null,
              range: {},
              page: 1,
            },
            replacePage: vi.fn(),
          }),
          waitForLateRequests: useWaitForLateRequests(),
        }),
      );

      await Promise.all([
        readingOf(progress, 'entries'),
        readingOf(history, 'entries'),
      ]);
      await waitForLateRequests();

      expect(searches).toHaveLength(1);
    },
  );

  describe('a watched filter change', () => {
    // The hide comes only through the values.
    it.each(
      [
        { next: { watched: 'fade' }, faded: [false, true] },
        { next: { watched: 'hide' }, faded: [false, false] },
      ] as const,
    )(
      'should fade the complete rows only under fade when $next comes on, with no request',
      async ({ next, faded }) => {
        servePaged({
          url: WATCHED_PROGRESS_URL,
          body: [SILO_ROW, OTHER_COMPLETE_ROW],
        });
        const { states, statuses, waitForLateRequests } =
          await renderWatchedChange(progressItems);

        const requests = await captureRequests(async () => {
          states.next(next);
          await waitForLateRequests();
        });

        expect(requests).toEqual([]);
        expect(statuses.at(-1)).toMatchObject({
          kind: 'ready',
          data: faded.map((isFaded) => ({ isFaded })),
        });
      },
    );
  });

  describe('on the dropped view', () => {
    const BOTH_STATS = { completed: 15, aired: 18, minutesLeft: 150, shows: 2 };

    const DROPPED_VALUES: ProgressItemsValues = { ...VALUES, filters: DROPPED };
    const droppedItems = pagedItemsOf(useProgressItems, DROPPED_VALUES);

    // With Devs and Silo, it gives each sort an order of its own.
    const ALPHA = siloUnderId(1, { title: 'Alpha' });
    const ALPHA_ROW = watchedProgressRow({
      show: ALPHA,
      lastWatchedAt: '2025-01-20T10:00:00.000Z',
    });
    const ALPHA_DROPPED = {
      ...SILO_DROPPED,
      hidden_at: '2023-01-01T12:00:00.000Z',
      show: ALPHA,
    };

    const serveBothDropped = (
      ...others: ReadonlyArray<typeof SILO_DROPPED>
    ) =>
      servePaged({
        url: DROPPED_URL,
        body: [...DroppedShowsResponseMock, SILO_DROPPED, ...others],
      });

    it('should list only the dropped shows whose title matches the term, and sum them', async () => {
      serveBothDropped();
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [DEVS_ROW, SILO_COMPLETE_ROW],
      });
      const { reading } = await renderStore(
        droppedItems({ term: 'devs' }).store,
      );

      expect(await readyIdsOf(reading)).toEqual([DEVS.id]);
      expect(await readingOf(reading, 'stats')).toEqual({
        completed: 5,
        aired: 8,
        minutesLeft: 150,
        shows: 1,
      });
    });

    it('should read rows with no dropped show among them as empty, with nothing summed', async () => {
      servePaged({ url: WATCHED_PROGRESS_URL, body: [SILO_COMPLETE_ROW] });
      const { reading } = await renderStore(droppedItems({}).store);

      await nextOf(statusOf(reading), 'empty');

      expect(await readingOf(reading, 'stats')).toEqual({
        completed: 0,
        aired: 0,
        minutesLeft: 0,
        shows: 0,
      });
    });

    it.each(
      [
        {
          sort: { by: 'added', how: 'asc' },
          served: [DEVS_ROW, ALPHA_ROW, SILO_COMPLETE_ROW],
          ids: [SILO.id, ALPHA.ids.trakt, DEVS.id],
        },
        {
          sort: { by: 'added', how: 'desc' },
          served: [SILO_COMPLETE_ROW, ALPHA_ROW, DEVS_ROW],
          ids: [DEVS.id, ALPHA.ids.trakt, SILO.id],
        },
        {
          sort: { by: 'hidden', how: 'desc' },
          served: [ALPHA_ROW, SILO_COMPLETE_ROW, DEVS_ROW],
          ids: [DEVS.id, SILO.id, ALPHA.ids.trakt],
        },
        {
          sort: { by: 'hidden', how: 'asc' },
          served: [DEVS_ROW, SILO_COMPLETE_ROW, ALPHA_ROW],
          ids: [ALPHA.ids.trakt, SILO.id, DEVS.id],
        },
        {
          sort: { by: 'title', how: 'asc' },
          served: [SILO_COMPLETE_ROW, DEVS_ROW, ALPHA_ROW],
          ids: [ALPHA.ids.trakt, DEVS.id, SILO.id],
        },
        {
          sort: { by: 'title', how: 'desc' },
          served: [ALPHA_ROW, DEVS_ROW, SILO_COMPLETE_ROW],
          ids: [SILO.id, DEVS.id, ALPHA.ids.trakt],
        },
      ] as const,
    )(
      'should reorder the rows served by the resolved sort, under $sort.by $sort.how',
      async ({ sort, served, ids }) => {
        serveBothDropped(ALPHA_DROPPED);
        servePaged({ url: WATCHED_PROGRESS_URL, body: served });
        const { reading } = await renderStore(
          droppedItems({ filters: { view: 'dropped', sort } }).store,
        );

        expect(await readyIdsOf(reading)).toEqual(ids);
      },
    );

    it.each(
      [
        {
          states: { watched: 'fade' },
          hidden: {},
          rows: [[SILO.id, true], [DEVS.id, false]],
          itemCount: 2,
          stats: BOTH_STATS,
        },
        {
          states: { watched: 'hide' },
          ...HIDES_WATCHED,
          rows: [[DEVS.id, false]],
          itemCount: 1,
          stats: { completed: 5, aired: 8, minutesLeft: 150, shows: 1 },
        },
        {
          states: {},
          hidden: {},
          rows: [[SILO.id, false], [DEVS.id, false]],
          itemCount: 2,
          stats: BOTH_STATS,
        },
      ] as const,
    )(
      'should fade or hide the complete rows, and count and sum the rows it lists, under $states',
      async ({ states, hidden, rows, itemCount, stats }) => {
        serveBothDropped();
        servePaged({
          url: WATCHED_PROGRESS_URL,
          body: [DEVS_ROW, SILO_COMPLETE_ROW],
        });
        const { reading } = await renderStore(
          droppedItems({ hidden }, valueObservable(states)).store,
        );

        const ready = await nextOf(statusOf(reading), 'ready');

        expect(ready.data.map(({ entry, isFaded }) => [entry.show.id, isFaded]))
          .toEqual(rows);
        expect(await readingOf(reading, 'itemCount')).toBe(itemCount);
        expect(await readingOf(reading, 'stats')).toEqual(stats);
      },
    );

    // The hide comes through the values, so the read it leaves keeps its pages.
    it('should keep the complete rows while only the watched filter it is given hides them', async () => {
      serveBothDropped();
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [DEVS_ROW, SILO_COMPLETE_ROW],
      });
      const { reading } = await renderStore(
        droppedItems({}, valueObservable({ watched: 'hide' })).store,
      );

      expect(await readyIdsOf(reading)).toEqual([SILO.id, DEVS.id]);
      expect(await readingOf(reading, 'itemCount')).toBe(2);
    });

    it('should hide every row under Dropped, and say that the Hide emptied the view', async () => {
      serveBothDropped();
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [DEVS_ROW, SILO_COMPLETE_ROW],
      });
      const { reading } = await renderStore(
        droppedItems({ hidden: { dropped: 'hide' } }).store,
      );

      await nextOf(statusOf(reading), 'empty');

      expect(await readingOf(reading, 'isEmptiedByHide')).toBe(true);
    });

    it('should read the shared rows, with no hide_completed and the default sort, whatever the eye and the sort', async () => {
      const searches = recordSearches(WATCHED_PROGRESS_URL, []);
      const { reading, waitForLateRequests } = await renderStore(() => ({
        ...droppedItems(
          {
            filters: { view: 'dropped', sort: { by: 'title', how: 'asc' } },
            ...HIDES_WATCHED,
          },
          valueObservable({ watched: 'hide' }),
        ).store(),
        waitForLateRequests: useWaitForLateRequests(),
      }));

      await readingOf(reading, 'entries');
      await waitForLateRequests();

      expect(searches).toHaveLength(1);
      searches.forEach((search) => {
        expect(search.get('sort_by')).toBe('added');
        expect(search.get('sort_how')).toBe('desc');
        expect(search.has('hide_completed')).toBe(false);
      });
    });

    it('should take a listed show off the list while its Restore is pending', async () => {
      serveBothDropped();
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [DEVS_ROW, SILO_COMPLETE_ROW],
      });
      const restoring = holdPost(RESTORE_URL);
      const { reading, restore } = await renderStore(() => ({
        ...droppedItems({}).store(),
        restore: useDrop(DEVS_DROP_SHOW).restore,
      }));
      const shown = shownIdsOf(reading);
      await vi.waitFor(() => expect(shown.at(-1)).toEqual([SILO.id, DEVS.id]));

      const restored = restore();
      await answerDialog('Restore this show?', 'Yes, restore it!');
      await restoring.requested;

      await vi.waitFor(() => expect(shown.at(-1)).toEqual([SILO.id]));

      restoring.release();
      await restored;
    });

    it('should leave a show whose Drop is pending out until the dropped list holds its date', async () => {
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [DEVS_ROW, SILO_COMPLETE_ROW],
      });
      const dropping = holdPost(DROP_URL);
      const { reading, drop, waitForLateRequests } = await renderStore(() => ({
        ...droppedItems({}).store(),
        drop: useDrop(SILO_DROP_SHOW).drop,
        waitForLateRequests: useWaitForLateRequests(),
      }));
      const shown = shownIdsOf(reading);
      await vi.waitFor(() => expect(shown.at(-1)).toEqual([DEVS.id]));

      const dropped = drop();
      await dropping.requested;
      await waitForLateRequests();

      expect(shown).not.toContainEqual(expect.arrayContaining([SILO.id]));
      expect(shown.at(-1)).toEqual([DEVS.id]);

      serveBothDropped();
      dropping.release();
      await dropped;

      await vi.waitFor(() => expect(shown.at(-1)).toEqual([SILO.id, DEVS.id]));
    });

    it('should leave a show whose Drop is kept after a failed refetch out, with no date to list it by', async () => {
      servePaged({
        url: WATCHED_PROGRESS_URL,
        body: [DEVS_ROW, SILO_COMPLETE_ROW],
      });
      const { reading, drop, waitForLateRequests } = await renderStore(() => ({
        ...droppedItems({}).store(),
        drop: useDrop(SILO_DROP_SHOW).drop,
        waitForLateRequests: useWaitForLateRequests(),
      }));
      const shown = shownIdsOf(reading);
      await vi.waitFor(() => expect(shown.at(-1)).toEqual([DEVS.id]));

      failOnce(DROPPED_URL);
      expect(await drop()).toBe(true);
      await waitForLateRequests();

      expect(shown).not.toContainEqual(expect.arrayContaining([SILO.id]));
      expect(shown.at(-1)).toEqual([DEVS.id]);
    });
  });
});
