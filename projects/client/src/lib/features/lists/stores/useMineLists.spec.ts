import type { TargetId } from '$lib/requests/models/TargetId.ts';
import { ownListItemIdsQuery } from '$lib/requests/queries/lists/ownListItemIdsQuery.ts';
import { MATRIX } from '$mocks/data/media-actions/MATRIX.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';
import { listItemsUrl } from '$mocks/data/users/listItemsUrl.ts';
import { WATCH_NEXT_LIST_RESPONSE } from '$mocks/data/users/WATCH_NEXT_LIST_RESPONSE.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';
import { server } from '$mocks/server.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { serveEmptyWatchNext } from '$test/beds/request/serveEmptyWatchNext.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';
import { useMineLists } from './useMineLists.ts';

const LISTED_ID = LIST_RESPONSE.ids.trakt;
const UNLISTED_ID = WATCH_NEXT_LIST_RESPONSE.ids.trakt;
const UNLISTED_ITEMS_URL = listItemsUrl(UNLISTED_ID);

function renderMine(ids: ReadonlyArray<number>, target: TargetId = MATRIX) {
  return renderStore(() => ({
    status: useMineLists({ ids, target }),
    waitForQueriesIdle: useWaitForQueriesIdle(),
    waitForLateRequests: useWaitForLateRequests(),
  }));
}

describe('store: useMineLists', () => {
  it('should read the ids of the Lists that hold the target', async () => {
    serveEmptyWatchNext();
    const { status } = await renderMine([LISTED_ID, UNLISTED_ID]);

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual(new Set([LISTED_ID]));
  });

  it('should read no ids when no List holds the target', async () => {
    const { status } = await renderMine([LISTED_ID], SILO);

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual(new Set());
  });

  it('should read no ids, and send no request, for no Lists', async () => {
    const requests = await captureRequests(async () => {
      const { status } = await renderMine([]);

      expect((await nextOf(status, 'ready')).data).toEqual(new Set());
    }, { pathIncludes: '/lists/' });

    expect(requests).toEqual([]);
  });

  it('should read as loading until every List has settled', async () => {
    holdRequest({ method: 'get', url: `${UNLISTED_ITEMS_URL}*` });
    const { status, waitForQueriesIdle } = await renderMine([
      LISTED_ID,
      UNLISTED_ID,
    ]);
    const kinds = kindsOf(status);

    await waitForQueriesIdle({
      queryKey: ownListItemIdsQuery(LISTED_ID).queryKey,
    });

    expect(kinds).toEqual(['loading']);
  });

  it('should read as error when a read fails, retrying only that read', async () => {
    server.use(http.get(`${UNLISTED_ITEMS_URL}*`, notFound));
    const { status, waitForLateRequests } = await renderMine([
      LISTED_ID,
      UNLISTED_ID,
    ]);
    const failed = await nextOf(status, 'error');
    const refetch = holdRequest({
      method: 'get',
      url: `${UNLISTED_ITEMS_URL}*`,
    });

    const requests = await captureRequests(async () => {
      failed.retry();
      await refetch.requested;
      refetch.release();
      await waitForLateRequests();
    });

    expect(requests).toEqual([
      toRequestLabel(
        'GET',
        `${UNLISTED_ITEMS_URL}/movie,show,season,episode`,
      ),
    ]);
  });
});
