import { PROGRESS_SORTS } from '$lib/features/progress/PROGRESS_SORTS.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { ShowDevsResponseMock } from '$mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { LATEST_WATCHED_AT } from '$mocks/data/sync/LATEST_WATCHED_AT.ts';
import { WATCHED_PROGRESS_URL } from '$mocks/data/sync/WATCHED_PROGRESS_URL.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { watchedProgressRow } from '$test/beds/request/watchedProgressRow.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { pagedItemsOf } from '$test/beds/store/pagedItemsOf.ts';
import { readyIdsOf } from '$test/beds/store/readyIdsOf.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { statusOf } from '$test/beds/store/statusOf.ts';
import { valueObservable } from '$test/beds/store/valueObservable.ts';
import { describe, expect, it } from 'vitest';
import {
  type ProgressItemsValues,
  useProgressItems,
} from './useProgressItems.ts';

const WATCHED_SORT = assertDefined(PROGRESS_SORTS.watched.at(0));
const DROPPED_SORT = assertDefined(PROGRESS_SORTS.dropped.at(0));

const VALUES: ProgressItemsValues = {
  filters: { view: 'watched', sort: WATCHED_SORT },
  hidesCompleted: false,
  show: null,
  page: 1,
};

const progressItems = pagedItemsOf(useProgressItems, VALUES);

// The mocks drop Devs; both shows are complete.
const serveRows = () =>
  servePaged({
    url: WATCHED_PROGRESS_URL,
    body: [ShowSiloResponseMock, ShowDevsResponseMock].map((show) =>
      watchedProgressRow({
        show,
        lastWatchedAt: LATEST_WATCHED_AT,
        aired: 8,
        completed: 8,
      })
    ),
  });

describe('store: useProgressItems', () => {
  it('should list the watched shows on the watched view', async () => {
    serveRows();
    const { reading } = await renderStore(progressItems({}).store);

    expect(await readyIdsOf(reading)).toEqual([SILO.id]);
  });

  it('should list the dropped shows on the dropped view', async () => {
    serveRows();
    const { reading } = await renderStore(
      progressItems({
        filters: { view: 'dropped', sort: DROPPED_SORT },
      }).store,
    );

    expect(await readyIdsOf(reading)).toEqual([DEVS.id]);
  });

  it.each(
    [
      { view: 'watched', filters: { view: 'watched', sort: WATCHED_SORT } },
      { view: 'dropped', filters: { view: 'dropped', sort: DROPPED_SORT } },
    ] as const,
  )(
    'should fade the complete rows of the $view view under the watched filter it is given',
    async ({ filters }) => {
      serveRows();
      const { reading } = await renderStore(
        progressItems({ filters }, valueObservable('fade')).store,
      );

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.map(({ isFaded }) => isFaded)).toEqual([true]);
    },
  );
});
