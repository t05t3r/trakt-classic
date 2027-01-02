import type { ListsType } from '#lib/requests/models/ListsType.ts';
import { OfficialListsMappedMock } from '#mocks/data/lists/mapped/OfficialListsMappedMock.ts';
import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';
import { HERETIC_ALL_LISTS_URL } from '#mocks/data/movies/HERETIC_ALL_LISTS_URL.ts';
import { HERETIC_OFFICIAL_LISTS_URL } from '#mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { HERETIC_PERSONAL_LISTS_URL } from '#mocks/data/movies/HERETIC_PERSONAL_LISTS_URL.ts';
import { HERETIC_LISTS_BY_TYPE } from '#mocks/data/summary/movies/heretic/HERETIC_LISTS_BY_TYPE.ts';
import { HereticListsMappedMock } from '#mocks/data/summary/movies/heretic/mapped/HereticListsMappedMock.ts';
import { HereticListsResponseMock } from '#mocks/data/summary/movies/heretic/response/HereticListsResponseMock.ts';
import { OfficialListsResponseMock } from '#mocks/data/lists/response/OfficialListsResponseMock.ts';
import { server } from '#mocks/server.ts';
import { toRequestLabel } from '#mocks/toRequestLabel.ts';
import { movieListsPath } from '#test/beds/lists/movieListsPath.ts';
import { kindsOf } from '#test/beds/query/kindsOf.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueriesIdle } from '#test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { readSettled } from '#test/beds/store/readSettled.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { openAt } from '#test/beds/url/openAt.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { titleListsQuery } from '#lib/features/summary/titleListsQuery.ts';
import { useMediaListsPage } from '../useMediaListsPage.ts';
import { useTitleLists } from './useTitleLists.ts';

const useHereticLists = () => useTitleLists(valueObservable(HERETIC_ADDRESS));

const useCount = () => useHereticLists().listsCount;

async function renderListsStatus() {
  const { status, waitForQueriesIdle, waitForLateRequests } = await renderStore(() => ({
    status: useHereticLists().listsStatus,
    waitForQueriesIdle: useWaitForQueriesIdle(),
    waitForLateRequests: useWaitForLateRequests(),
  }));

  return {
    status,
    waitForLateRequests,
    waitForSettled: (type: ListsType) =>
      waitForQueriesIdle({
        queryKey: titleListsQuery({ address: HERETIC_ADDRESS, type }).queryKey,
      }),
  };
}

const serveNoLists = (url: string) => servePaged({ url, body: [] });

const serveFailure = (url: string) => server.use(http.get(url, notFound));

describe('useTitleLists: status', () => {
  it('should read as loading while the official lists load', async () => {
    holdRequest({ method: 'get', url: HERETIC_OFFICIAL_LISTS_URL });
    const { status, waitForSettled } = await renderListsStatus();
    const kinds = kindsOf(status);

    await waitForSettled('personal');

    expect(kinds).toEqual(['loading']);
  });

  it('should read as loading while the personal lists load, even when the official ones failed', async () => {
    serveFailure(HERETIC_OFFICIAL_LISTS_URL);
    holdRequest({ method: 'get', url: HERETIC_PERSONAL_LISTS_URL });
    const { status, waitForSettled } = await renderListsStatus();
    const kinds = kindsOf(status);

    await waitForSettled('official');

    expect(kinds).toEqual(['loading']);
  });

  it('should read as error when either read failed, retrying only the failed read', async () => {
    serveFailure(HERETIC_PERSONAL_LISTS_URL);
    const { status, waitForLateRequests } = await renderListsStatus();
    const failed = await nextOf(status, 'error');
    const refetch = holdRequest({
      method: 'get',
      url: HERETIC_PERSONAL_LISTS_URL,
    });

    const requests = await captureRequests(async () => {
      failed.retry();
      await refetch.requested;
      refetch.release();
      await waitForLateRequests();
    });

    expect(requests).toEqual([toRequestLabel('GET', HERETIC_PERSONAL_LISTS_URL)]);
  });

  it('should retry each read that failed', async () => {
    serveFailure(HERETIC_OFFICIAL_LISTS_URL);
    serveFailure(HERETIC_PERSONAL_LISTS_URL);
    const { status, waitForLateRequests } = await renderListsStatus();
    const failed = await nextOf(status, 'error');
    const officialRefetch = holdRequest({
      method: 'get',
      url: HERETIC_OFFICIAL_LISTS_URL,
    });
    const personalRefetch = holdRequest({
      method: 'get',
      url: HERETIC_PERSONAL_LISTS_URL,
    });

    failed.retry();
    await officialRefetch.requested;
    await personalRefetch.requested;
    officialRefetch.release();
    personalRefetch.release();
    await waitForLateRequests();
  });

  it('should read as error when a read fails, then ready once a retry lands', async () => {
    serveFailure(HERETIC_PERSONAL_LISTS_URL);
    const { status } = await renderListsStatus();
    const kinds = kindsOf(status);
    const failed = await nextOf(status, 'error');

    server.use(
      http.get(HERETIC_PERSONAL_LISTS_URL, () => HttpResponse.json(HereticListsResponseMock)),
    );
    failed.retry();
    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual(HERETIC_LISTS_BY_TYPE);
    expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
  });

  it('should read as empty only when both reads are empty', async () => {
    serveNoLists(HERETIC_OFFICIAL_LISTS_URL);
    serveNoLists(HERETIC_PERSONAL_LISTS_URL);
    const { status } = await renderListsStatus();

    expect(await nextOf(status, 'empty')).toEqual({ kind: 'empty' });
  });

  it('should read the official and the personal lists apart', async () => {
    const { status } = await renderListsStatus();

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual(HERETIC_LISTS_BY_TYPE);
  });

  it("should read each type's count from its page headers", async () => {
    servePaged({
      url: HERETIC_OFFICIAL_LISTS_URL,
      body: OfficialListsResponseMock,
      itemCount: 12,
    });
    servePaged({
      url: HERETIC_PERSONAL_LISTS_URL,
      body: HereticListsResponseMock,
      itemCount: 912,
    });
    const { status } = await renderListsStatus();

    const ready = await nextOf(status, 'ready');

    expect(ready.data).toEqual({
      official: { lists: OfficialListsMappedMock, count: 12 },
      personal: { lists: HereticListsMappedMock, count: 912 },
    });
  });

  it.each([
    {
      empty: 'official',
      url: HERETIC_OFFICIAL_LISTS_URL,
      data: {
        ...HERETIC_LISTS_BY_TYPE,
        official: { lists: [], count: undefined },
      },
    },
    {
      empty: 'personal',
      url: HERETIC_PERSONAL_LISTS_URL,
      data: {
        ...HERETIC_LISTS_BY_TYPE,
        personal: { lists: [], count: undefined },
      },
    },
  ])(
    'should read as ready with no $empty lists when only the other read has lists',
    async ({ url, data }) => {
      serveNoLists(url);
      const { status } = await renderListsStatus();

      const ready = await nextOf(status, 'ready');

      expect(ready.data).toEqual(data);
    },
  );

  it.each([
    {
      reads: 'still load',
      answer: (url: string) => void holdRequest({ method: 'get', url }),
    },
    { reads: 'fail', answer: serveFailure },
    { reads: 'hold lists', answer: () => {} },
  ])(
    'should read as empty at a count of 0 while the official and the personal reads $reads',
    async ({ answer }) => {
      servePaged({ url: HERETIC_ALL_LISTS_URL, body: [], itemCount: 0 });
      answer(HERETIC_OFFICIAL_LISTS_URL);
      answer(HERETIC_PERSONAL_LISTS_URL);
      const { status } = await renderListsStatus();

      expect(await nextOf(status, 'empty')).toEqual({ kind: 'empty' });
    },
  );
});

describe('useTitleLists: count', () => {
  it('should count the lists of every type from the page headers', async () => {
    servePaged({
      url: HERETIC_ALL_LISTS_URL,
      body: HereticListsResponseMock,
      itemCount: 169,
    });

    expect(await readSettled(useCount)).toBe(169);
  });

  it('should leave the count unknown when the answer has no page headers', async () => {
    expect(await readSettled(useCount)).toBeUndefined();
  });

  it('should leave the count unknown when the read fails', async () => {
    server.use(http.get(HERETIC_ALL_LISTS_URL, notFound));

    expect(await readSettled(useCount)).toBeUndefined();
  });

  it("should send the read the All page's first page sends, so the two share it", async () => {
    openAt(movieListsPath('all'));

    const requests = await captureRequests(
      async () => {
        const { count, reading, waitForQueriesIdle } = await renderStore(() => ({
          count: useCount(),
          reading: useMediaListsPage(() => HERETIC_ADDRESS).read({
            type: 'all',
            sort: 'popular',
            page: 1,
          }),
          waitForQueriesIdle: useWaitForQueriesIdle(),
        }));
        collectStates(count);
        collectStates(reading);
        await waitForQueriesIdle();
      },
      { pathIncludes: '/lists/' },
    );

    expect(requests).toEqual([toRequestLabel('GET', HERETIC_ALL_LISTS_URL)]);
  });
});
