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
import { pagedItemsOf } from '$test/beds/store/pagedItemsOf.ts';
import { readyIdsOf } from '$test/beds/store/readyIdsOf.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { describe, expect, it } from 'vitest';
import {
  type ProgressItemsValues,
  useProgressItems,
} from './useProgressItems.ts';

const WATCHED_SORT = assertDefined(PROGRESS_SORTS.watched.at(0));
const DROPPED_SORT = assertDefined(PROGRESS_SORTS.dropped.at(0));

const VALUES: ProgressItemsValues = {
  filters: { view: 'watched', sort: WATCHED_SORT },
  watched: null,
  show: null,
  page: 1,
};

const progressItems = pagedItemsOf(useProgressItems, VALUES);

// The mocks drop Devs.
const serveRows = () =>
  servePaged({
    url: WATCHED_PROGRESS_URL,
    body: [
      watchedProgressRow({
        show: ShowSiloResponseMock,
        lastWatchedAt: LATEST_WATCHED_AT,
      }),
      watchedProgressRow({
        show: ShowDevsResponseMock,
        lastWatchedAt: LATEST_WATCHED_AT,
      }),
    ],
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
});
