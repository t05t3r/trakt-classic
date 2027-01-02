import { afterNavigate } from '$app/navigation';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { listItemIdsQuery } from '#lib/requests/queries/lists/listItemIdsQuery.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { time } from '#lib/utils/timing/time.ts';
import { NOOP_FN } from '#lib/utils/NOOP_FN.ts';
import { ITEMS_URL } from '#mocks/data/users/ITEMS_URL.ts';
import { LIST_ID } from '#mocks/data/users/LIST_ID.ts';
import { LIST_REF } from '#mocks/data/users/LIST_REF.ts';
import { server } from '#mocks/server.ts';
import { setNetwork } from '#test/beds/network/setNetwork.ts';
import { NEGATIVE_CLAIM_WINDOW } from '#test/beds/promise/NEGATIVE_CLAIM_WINDOW.ts';
import { settleWithin } from '#test/beds/promise/settleWithin.ts';
import { createTestBedQuery } from '#test/beds/query/createTestBedQuery.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { probeQuery } from '#test/beds/query/probeQuery.ts';
import { useWaitForQueryFetching } from '#test/beds/query/useWaitForQueryFetching.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { useWaitForQueryPaused } from '#test/beds/query/useWaitForQueryPaused.ts';
import { useWaitForUnobserved } from '#test/beds/query/useWaitForUnobserved.ts';
import { waitForSuccess } from '#test/beds/query/waitForSuccess.ts';
import { failOnce } from '#test/beds/request/failOnce.ts';
import { holdResponse } from '#test/beds/request/holdResponse.ts';
import { movieListItem } from '#test/beds/request/movieListItem.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { pagedResponse } from '#test/beds/request/pagedResponse.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import { serveTwoPages } from '#test/beds/request/serveTwoPages.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { idsOf } from '#test/beds/store/idsOf.ts';
import { readKnown } from '#test/beds/store/readKnown.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { fireNavigation } from '#test/beds/url/fireNavigation.ts';
import { http, HttpResponse } from 'msw';
import type { Subscription } from 'rxjs';
import { afterEach, describe, expect, it } from 'vitest';
import { useInvalidator } from './useInvalidator.ts';
import { useSnapshot, useSnapshotStatus } from './useSnapshot.ts';

const ACTION = InvalidateAction.Rated('movie');
const FIRST_PATH = '/invalidator/first';
const SECOND_PATH = '/invalidator/second';
const FIRST_URL = `http://localhost${FIRST_PATH}`;
const SECOND_URL = `http://localhost${SECOND_PATH}`;

const firstQuery = probeQuery({
  key: 'invalidatorFirst',
  path: FIRST_PATH,
  ttl: null,
  invalidations: [ACTION],
});
const secondQuery = probeQuery({
  key: 'invalidatorSecond',
  path: SECOND_PATH,
  ttl: null,
  invalidations: [ACTION],
});
// Fresh for longer than a spec runs, so only an invalidation sends a request at mount.
const LASTING_KEY = 'invalidatorLasting';
const lastingQuery = probeQuery({
  key: LASTING_KEY,
  path: FIRST_PATH,
  ttl: time.hours(1),
  invalidations: [ACTION],
});

const LIST_ACTION = InvalidateAction.ListedIn(LIST_ID);
const LIST_QUERY = listItemIdsQuery({ list: LIST_REF });

// The second page waits for the spec, so the wait can be read while it loads.
function serveGrownList(second: () => Response) {
  const held = holdResponse(second);
  const requests: string[] = [];
  serveTwoPages({
    url: ITEMS_URL,
    first: [movieListItem(481)],
    second: () => {
      requests.push('second');
      return held.answer();
    },
  });

  return { requested: held.requested, release: held.release, requests };
}

type InvalidateAll = ReturnType<typeof useInvalidator>['invalidateAll'];

// A further page fails, so the write leaves a wait for the list's next read.
async function waitAfterFailedListRefetch(invalidateAll: InvalidateAll) {
  serveGrownList(notFound).release();
  return assertDefined(
    await invalidateAll([LIST_ACTION], [LIST_QUERY.queryKey]),
  );
}

function navigationRequests(
  waitForLateRequests: () => Promise<void>,
  pathIncludes: string,
): () => Promise<string[]> {
  return () =>
    captureRequests(async () => {
      fireNavigation(afterNavigate);
      await waitForLateRequests();
    }, { pathIncludes });
}

function serve(path: string, onRequest: () => Promise<void> | void) {
  server.use(
    http.get(`http://localhost${path}`, async () => {
      await onRequest();
      return HttpResponse.json(path);
    }),
  );
}

describe('useInvalidator', () => {
  const subscriptions: Subscription[] = [];

  afterEach(() => {
    subscriptions.splice(0).forEach((subscription) =>
      subscription.unsubscribe()
    );
    setNetwork('online');
  });

  async function renderListSnapshot() {
    const store = await renderStore(() => ({
      ...useInvalidator(),
      waitForUnobserved: useWaitForUnobserved(),
      waitForLateRequests: useWaitForLateRequests(),
      snapshot: useSnapshot(LIST_QUERY, {
        select: idsOf,
        whileUnsettled: 'hold',
      }),
      status: useSnapshotStatus(LIST_QUERY, { select: idsOf }),
    }));
    const reads: Array<ReadonlyArray<number> | undefined> = [];
    const subscription = store.snapshot.subscribe((ids) => reads.push(ids));
    subscriptions.push(subscription);
    return { ...store, reads, subscription };
  }

  async function renderSnapshot() {
    servePaged({ url: ITEMS_URL, body: [movieListItem(481)] });
    const store = await renderListSnapshot();
    await readKnown(store.snapshot);
    return store;
  }

  it('should wait for the refetch a later invalidation starts in place of a paused one', async () => {
    const events: string[] = [];
    serve(FIRST_PATH, () => {
      events.push('fetch');
    });
    const { invalidate, waitForQueryPaused, first } = await renderStore(() => ({
      ...useInvalidator(),
      waitForQueryPaused: useWaitForQueryPaused(),
      first: createTestBedQuery(firstQuery()),
    }));
    subscriptions.push(first.subscribe());
    await waitForSuccess(first);

    setNetwork('offline');
    const earlier = invalidate(ACTION).then(() => events.push('settled'));
    await waitForQueryPaused({ queryKey: firstQuery().queryKey });
    const later = invalidate(ACTION);
    const whileOffline = await settleWithin(earlier, NEGATIVE_CLAIM_WINDOW);

    setNetwork('online');
    await Promise.all([earlier, later]);

    expect(whileOffline).toBe('pending');
    expect(events).toEqual(['fetch', 'fetch', 'settled']);
  });

  it('should wait for a paused refetch that resumes while it waits for another fetch', async () => {
    const events: string[] = [];
    const firstHold = holdResponse(() => undefined);
    const secondHold = holdResponse(() => undefined);
    serve(FIRST_PATH, NOOP_FN);
    serve(SECOND_PATH, secondHold.answer);
    const {
      invalidate,
      waitForQueryPaused,
      waitForQueryFetching,
      first,
      second,
    } = await renderStore(() => ({
      ...useInvalidator(),
      waitForQueryPaused: useWaitForQueryPaused(),
      waitForQueryFetching: useWaitForQueryFetching(),
      first: createTestBedQuery(firstQuery()),
      second: createTestBedQuery(secondQuery()),
    }));
    subscriptions.push(first.subscribe());
    await waitForSuccess(first);
    subscriptions.push(second.subscribe());
    await waitForQueryFetching({ queryKey: secondQuery().queryKey });
    serve(FIRST_PATH, () => {
      events.push('refetch');
      return firstHold.answer();
    });

    setNetwork('offline');
    const invalidation = invalidate(ACTION).then(() => events.push('settled'));
    await waitForQueryPaused({ queryKey: firstQuery().queryKey });
    setNetwork('online');
    await waitForQueryFetching({ queryKey: firstQuery().queryKey });
    secondHold.release();
    const whileRefetching = await settleWithin(
      invalidation,
      NEGATIVE_CLAIM_WINDOW,
    );

    firstHold.release();
    await invalidation;

    expect(whileRefetching).toBe('pending');
    expect(events).toEqual(['refetch', 'settled']);
  });

  describe('with a request on its way', () => {
    // The lasting query holds data, and nothing observes it while its request
    // numbered `held` waits for the spec; `answer` serves every request by number.
    async function renderHeldUnobserved(
      { held, answer }: { held: number; answer: (request: number) => Response },
    ) {
      const requests: string[] = [];
      const hold = holdResponse(answer);
      server.use(
        http.get(FIRST_URL, () => {
          requests.push(FIRST_PATH);
          return requests.length === held
            ? hold.answer(held)
            : answer(requests.length);
        }),
      );
      const store = await renderStore(() => ({
        ...useInvalidator(),
        waitForUnobserved: useWaitForUnobserved(),
        waitForLateRequests: useWaitForLateRequests(),
        lasting: createTestBedQuery(lastingQuery()),
      }));
      const unobserved = () =>
        store.waitForUnobserved({ queryKey: lastingQuery().queryKey });
      const mount = store.lasting.subscribe();
      await waitForSuccess(store.lasting);
      mount.unsubscribe();
      await unobserved();
      await store.invalidateAll([ACTION]);
      const remount = store.lasting.subscribe();
      await hold.requested;
      remount.unsubscribe();
      await unobserved();
      return { ...store, release: hold.release, requests };
    }

    it('should not take the answer from before the write as fresh for a query with no observer', async () => {
      const { invalidateAll, waitForLateRequests, lasting, release, requests } =
        await renderHeldUnobserved({
          held: 2,
          answer: () => HttpResponse.json(FIRST_PATH),
        });

      const write = invalidateAll([ACTION]);
      release();
      await write;
      await waitForLateRequests();
      subscriptions.push(lasting.subscribe());
      await waitForLateRequests();

      expect(requests).toHaveLength(3);
    });

    it('should resolve the write before the held answer of a query with no observer that no reader names, and leave it stale once it answers', async () => {
      const { invalidateAll, waitForLateRequests, lasting, release, requests } =
        await renderHeldUnobserved({
          held: 2,
          answer: () => HttpResponse.json(FIRST_PATH),
        });

      const beforeAnswer = await settleWithin(
        invalidateAll([ACTION]),
        NEGATIVE_CLAIM_WINDOW,
      );
      release();
      await waitForLateRequests();
      subscriptions.push(lasting.subscribe());
      await waitForLateRequests();

      expect(beforeAnswer).toBe('resolved');
      expect(requests).toHaveLength(3);
    });

    it('should send no request beyond its retries for a query with no observer failing with a 5xx, and leave it stale', async () => {
      const { invalidateAll, waitForLateRequests, lasting, release, requests } =
        await renderHeldUnobserved({
          held: 3,
          answer: (request) =>
            request === 1 || request > 3
              ? HttpResponse.json(FIRST_PATH)
              : HttpResponse.json(FIRST_PATH, { status: 503 }),
        });

      const write = invalidateAll([ACTION]);
      release();
      await write;
      await waitForLateRequests();
      const beforeMount = requests.length;
      subscriptions.push(lasting.subscribe());
      await waitForLateRequests();

      expect(beforeMount).toBe(3);
      expect(requests).toHaveLength(4);
    });

    it("should end an observed reader's wait on the read sent after the write, not on the first load from before it", async () => {
      const beforeWrite = holdResponse(NOOP_FN);
      const resent = holdResponse(NOOP_FN);
      const requests: string[] = [];
      serve(FIRST_PATH, () => {
        requests.push(FIRST_PATH);
        return requests.length === 1 ? beforeWrite.answer() : resent.answer();
      });
      const { invalidateAll, first } = await renderStore(() => ({
        ...useInvalidator(),
        first: createTestBedQuery(firstQuery()),
      }));
      subscriptions.push(first.subscribe());
      await beforeWrite.requested;

      const invalidation = invalidateAll([ACTION], [firstQuery().queryKey]);
      beforeWrite.release();
      const afterOldAnswer = await settleWithin(
        invalidation,
        NEGATIVE_CLAIM_WINDOW,
      );
      resent.release();

      expect(afterOldAnswer).toBe('pending');
      expect(await invalidation).toBeUndefined();
      expect(requests).toHaveLength(2);
    });
  });

  describe('with a reader', () => {
    const renderUnreadReader = () =>
      renderStore(() => ({
        ...useInvalidator(),
        waitForUnobserved: useWaitForUnobserved(),
        first: createTestBedQuery(firstQuery()),
      }));

    async function renderReader() {
      serve(FIRST_PATH, NOOP_FN);
      const store = await renderUnreadReader();
      subscriptions.push(store.first.subscribe());
      await waitForSuccess(store.first);
      return store;
    }

    // The reader fails its refetch, so the write leaves a wait for its next read.
    async function waitAfterFailedRefetch(
      invalidateAll: InvalidateAll,
    ) {
      failOnce(FIRST_URL);
      return assertDefined(
        await invalidateAll([ACTION], [firstQuery().queryKey]),
      );
    }

    async function dropReaderObservers(
      waitForUnobserved: ReturnType<typeof useWaitForUnobserved>,
    ) {
      subscriptions.splice(0).forEach((subscription) =>
        subscription.unsubscribe()
      );
      await waitForUnobserved({ queryKey: firstQuery().queryKey });
    }

    // The reader's request is on its way with no observer when the write lands.
    async function holdUnobservedRead(
      { first, waitForUnobserved }: Awaited<
        ReturnType<typeof renderUnreadReader>
      >,
    ) {
      const beforeWrite = holdResponse(NOOP_FN);
      const reread = holdResponse(NOOP_FN);
      const requests: string[] = [];
      serve(FIRST_PATH, () => {
        requests.push(FIRST_PATH);
        return requests.length === 1 ? beforeWrite.answer() : reread.answer();
      });
      const load = first.subscribe();
      await beforeWrite.requested;
      load.unsubscribe();
      await waitForUnobserved({ queryKey: firstQuery().queryKey });
      return { beforeWrite, reread, requests };
    }

    async function expectWaitEndsOnReadAfter(
      store: Awaited<ReturnType<typeof renderUnreadReader>>,
    ) {
      const { beforeWrite, reread, requests } = await holdUnobservedRead(store);

      const invalidation = store.invalidateAll([ACTION], [
        firstQuery().queryKey,
      ]);
      beforeWrite.release();
      const waiting = assertDefined(await invalidation)();
      const afterOldAnswer = await settleWithin(
        waiting,
        NEGATIVE_CLAIM_WINDOW,
      );
      reread.release();

      expect(afterOldAnswer).toBe('pending');
      expect(await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW))
        .toBe('resolved');
      expect(requests).toHaveLength(2);
    }

    it('should resolve a wait for the next read when the reader fails its refetch', async () => {
      const { invalidateAll } = await renderReader();
      failOnce(FIRST_URL);

      const untilRead = await invalidateAll([ACTION], [firstQuery().queryKey]);

      expect(untilRead).toBeTypeOf('function');
    });

    it('should resolve no wait when the reader reads in its refetch', async () => {
      const { invalidateAll } = await renderReader();

      expect(await invalidateAll([ACTION], [firstQuery().queryKey]))
        .toBeUndefined();
    });

    it('should resolve no wait for a reader that is not cached', async () => {
      const { invalidateAll } = await renderReader();
      failOnce(FIRST_URL);

      expect(await invalidateAll([ACTION], [secondQuery().queryKey]))
        .toBeUndefined();
    });

    it('should end the wait on a later read', async () => {
      const { invalidate, invalidateAll } = await renderReader();
      const untilRead = await waitAfterFailedRefetch(invalidateAll);

      const waiting = untilRead();
      const beforeRead = await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW);
      await invalidate(ACTION);

      expect(beforeRead).toBe('pending');
      expect(await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW))
        .toBe('resolved');
    });

    it('should end the wait on a remount that reads, not on the observer loss before it', async () => {
      const { invalidateAll, first, waitForUnobserved } = await renderReader();
      const untilRead = await waitAfterFailedRefetch(invalidateAll);

      const waiting = untilRead();
      await dropReaderObservers(waitForUnobserved);
      const unobserved = await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW);
      subscriptions.push(first.subscribe());

      expect(unobserved).toBe('pending');
      await waiting;
    });

    it('should resolve a wait for a reader cached with no observer, ended by the next mount that reads', async () => {
      const { invalidateAll, first, waitForUnobserved } = await renderReader();
      await dropReaderObservers(waitForUnobserved);

      const untilRead = assertDefined(
        await invalidateAll([ACTION], [firstQuery().queryKey]),
      );
      const waiting = untilRead();
      const beforeMount = await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW);
      subscriptions.push(first.subscribe());

      expect(beforeMount).toBe('pending');
      await waiting;
    });

    it('should end the wait for a reader with no observer on the read after the held answer from before the write', async () => {
      const store = await renderReader();
      await dropReaderObservers(store.waitForUnobserved);

      await expectWaitEndsOnReadAfter(store);
    });

    it('should read again a reader with no observer once its first load from before the write answers, and end the wait on that read', async () => {
      await expectWaitEndsOnReadAfter(await renderUnreadReader());
    });

    it('should read a reader again once when two writes land during one of its requests', async () => {
      const store = await renderReader();
      await dropReaderObservers(store.waitForUnobserved);
      const { beforeWrite, reread, requests } = await holdUnobservedRead(store);

      const writes = [ACTION, ACTION].map((action) =>
        store.invalidateAll([action], [firstQuery().queryKey])
      );
      beforeWrite.release();
      const waits = await Promise.all(writes);
      reread.release();
      await Promise.all(waits.map((wait) => assertDefined(wait)()));

      expect(requests).toHaveLength(2);
    });

    it('should end the wait when the reader leaves the cache', async () => {
      const { invalidate, invalidateAll } = await renderReader();
      const untilRead = await waitAfterFailedRefetch(invalidateAll);

      const waiting = untilRead();
      await invalidate(InvalidateAction.Auth);

      expect(await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW))
        .toBe('resolved');
    });
  });

  describe('with two readers', () => {
    async function renderReaders() {
      serve(FIRST_PATH, NOOP_FN);
      serve(SECOND_PATH, NOOP_FN);
      const store = await renderStore(() => ({
        ...useInvalidator(),
        waitForLateRequests: useWaitForLateRequests(),
        first: createTestBedQuery(firstQuery()),
        second: createTestBedQuery(secondQuery()),
      }));
      subscriptions.push(store.first.subscribe(), store.second.subscribe());
      await Promise.all([
        waitForSuccess(store.first),
        waitForSuccess(store.second),
      ]);
      failOnce(FIRST_URL);
      failOnce(SECOND_URL);
      const untilRead = assertDefined(
        await store.invalidateAll([ACTION], [
          firstQuery().queryKey,
          secondQuery().queryKey,
        ]),
      );
      return { ...store, waiting: untilRead() };
    }

    it('should end the wait only once both readers have read', async () => {
      const { invalidate, waiting } = await renderReaders();
      failOnce(SECOND_URL);

      await invalidate(ACTION);
      const oneRead = await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW);
      await invalidate(ACTION);

      expect(oneRead).toBe('pending');
      expect(await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW))
        .toBe('resolved');
    });

    it('should stop re-reading a reader that read while the other still waits', async () => {
      const { waitForLateRequests, waiting } = await renderReaders();
      const navigate = navigationRequests(waitForLateRequests, '/invalidator/');
      failOnce(SECOND_URL);
      await navigate();
      const oneRead = await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW);

      const requests = await navigate();

      expect(oneRead).toBe('pending');
      expect(requests).toEqual([`GET ${SECOND_PATH}`]);
      await waiting;
    });
  });

  describe('with a Snapshot reader', () => {
    it('should resolve a wait for the next read when a further page fails', async () => {
      const { invalidateAll } = await renderSnapshot();
      serveGrownList(notFound).release();

      const untilRead = await invalidateAll(
        [LIST_ACTION],
        [LIST_QUERY.queryKey],
      );

      expect(untilRead).toBeTypeOf('function');
    });

    it('should resolve no wait when the further page is read', async () => {
      const { invalidateAll } = await renderSnapshot();
      serveGrownList(() =>
        pagedResponse({ body: [movieListItem(482)], page: 2, pageCount: 2 })
      ).release();

      expect(await invalidateAll([LIST_ACTION], [LIST_QUERY.queryKey]))
        .toBeUndefined();
    });

    it('should end the wait on a later read', async () => {
      const { invalidate, invalidateAll } = await renderSnapshot();
      const untilRead = await waitAfterFailedListRefetch(invalidateAll);

      const waiting = untilRead();
      const beforeRead = await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW);
      servePaged({ url: ITEMS_URL, body: [movieListItem(481)] });
      await invalidate(LIST_ACTION);

      expect(beforeRead).toBe('pending');
      expect(await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW))
        .toBe('resolved');
    });

    it('should end the wait on a remount that reads', async () => {
      const { invalidateAll, snapshot, subscription, waitForUnobserved } =
        await renderSnapshot();
      const untilRead = await waitAfterFailedListRefetch(invalidateAll);

      const waiting = untilRead();
      subscription.unsubscribe();
      await waitForUnobserved({ queryKey: LIST_QUERY.queryKey });
      const unobserved = await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW);
      servePaged({ url: ITEMS_URL, body: [movieListItem(481)] });
      subscriptions.push(snapshot.subscribe());

      expect(unobserved).toBe('pending');
      await waiting;
    });

    it('should not re-read on a later navigation a reader with no observer that a navigation re-read cleanly', async () => {
      const {
        invalidateAll,
        subscription,
        waitForUnobserved,
        waitForLateRequests,
      } = await renderSnapshot();
      const untilRead = await waitAfterFailedListRefetch(invalidateAll);
      const waiting = untilRead();
      subscription.unsubscribe();
      await waitForUnobserved({ queryKey: LIST_QUERY.queryKey });
      servePaged({ url: ITEMS_URL, body: [movieListItem(481)] });
      const navigate = navigationRequests(waitForLateRequests, '/items');

      const first = await navigate();
      const second = await navigate();

      expect(first).toHaveLength(1);
      expect(second).toEqual([]);
      expect(await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW))
        .toBe('pending');
    });
  });

  describe('with the first page of a Snapshot on its way', () => {
    type HeldFirstPageParams = { pageCount: number; reread?: () => Response };

    // The first answer is from before the write, and waits for the spec.
    async function renderHeldFirstPage(
      {
        pageCount,
        reread = () => pagedResponse({ body: [movieListItem(482)], pageCount }),
      }: HeldFirstPageParams,
    ) {
      const pages: string[] = [];
      const beforeWrite = holdResponse(() =>
        pagedResponse({ body: [movieListItem(481)], pageCount })
      );
      server.use(
        http.get(ITEMS_URL, ({ request }) => {
          const page = new URL(request.url).searchParams.get('page') ?? '1';
          pages.push(page);
          if (pages.length === 1) return beforeWrite.answer();

          return page === '1'
            ? reread()
            : pagedResponse({ body: [movieListItem(483)], page: 2, pageCount });
        }),
      );
      const store = await renderListSnapshot();
      await beforeWrite.requested;
      return { ...store, pages, release: beforeWrite.release };
    }

    it('should read every page again after the write', async () => {
      const { invalidate, waitForLateRequests, reads, release } =
        await renderHeldFirstPage({ pageCount: 2 });

      const write = invalidate(LIST_ACTION);
      release();
      await write;
      await waitForLateRequests();

      expect(reads.at(-1)).toEqual([482, 483]);
    });

    it.each([
      { pageCount: 1, read: [482] },
      { pageCount: 2, read: [482, 483] },
    ])(
      'should end the wait of each of three writes, and read a list of $pageCount page(s) again once',
      async ({ pageCount, read }) => {
        const { invalidateAll, waitForLateRequests, reads, pages, release } =
          await renderHeldFirstPage({ pageCount });

        const writes = [LIST_ACTION, LIST_ACTION, LIST_ACTION].map((action) =>
          invalidateAll([action], [LIST_QUERY.queryKey])
        );
        release();
        const waits = await Promise.all(writes);
        await Promise.all(waits.map((wait) => wait?.()));
        await waitForLateRequests();

        expect(reads.at(-1)).toEqual(read);
        expect(pages.filter((page) => page === '1')).toHaveLength(2);
      },
    );

    it('should read as error and keep the wait when the re-read of page 1 fails, until a retry reads every page', async () => {
      const { invalidateAll, status, waitForLateRequests, pages, release } =
        await renderHeldFirstPage({ pageCount: 2, reread: notFound });
      const statuses = collectStates(status);

      const write = invalidateAll([LIST_ACTION], [LIST_QUERY.queryKey]);
      release();
      const untilRead = assertDefined(await write);
      const waiting = untilRead();
      await waitForLateRequests();

      expect(pages.at(-1)).toBe('1');
      expect(statuses.at(-1)?.kind).toBe('error');
      expect(await settleWithin(waiting, NEGATIVE_CLAIM_WINDOW))
        .toBe('pending');

      const failed = await nextOf(status, 'error');
      serveTwoPages({
        url: ITEMS_URL,
        first: [movieListItem(482)],
        second: [movieListItem(483)],
      });
      const requests = await captureRequests(async () => {
        failed.retry();
        await waiting;
        await waitForLateRequests();
      }, { pathIncludes: '/items' });

      expect(requests).toHaveLength(2);
      expect(statuses.at(-1)).toEqual({ kind: 'ready', data: [482, 483] });
    });

    it('should read a reader with no observer again once when two writes land', async () => {
      const {
        invalidateAll,
        subscription,
        waitForUnobserved,
        waitForLateRequests,
        pages,
        release,
      } = await renderHeldFirstPage({ pageCount: 1 });
      subscription.unsubscribe();
      await waitForUnobserved({ queryKey: LIST_QUERY.queryKey });

      const writes = [LIST_ACTION, LIST_ACTION].map((action) =>
        invalidateAll([action], [LIST_QUERY.queryKey])
      );
      release();
      await Promise.all(writes);
      await waitForLateRequests();

      expect(pages).toHaveLength(2);
    });

    it('should read every page again on a remount when a write lands with no observer', async () => {
      const {
        invalidate,
        snapshot,
        subscription,
        waitForUnobserved,
        waitForLateRequests,
        pages,
        release,
      } = await renderHeldFirstPage({ pageCount: 2 });
      subscription.unsubscribe();
      await waitForUnobserved({ queryKey: LIST_QUERY.queryKey });

      const write = invalidate(LIST_ACTION);
      release();
      await write;
      await waitForLateRequests();
      const reads = collectStates(snapshot);
      await waitForLateRequests();

      expect(reads.at(-1)).toEqual([482, 483]);
      expect(pages.filter((page) => page === '1')).toHaveLength(2);
    });
  });

  describe('when a refetch lands with a further page to read', () => {
    it('should wait until the further page is read', async () => {
      const { invalidate, reads } = await renderSnapshot();
      const { requested, release } = serveGrownList(() =>
        pagedResponse({ body: [movieListItem(482)], page: 2, pageCount: 2 })
      );

      const invalidation = invalidate(LIST_ACTION);
      await requested;
      const whileLoading = await settleWithin(
        invalidation,
        NEGATIVE_CLAIM_WINDOW,
      );
      release();
      await invalidation;

      expect(whileLoading).toBe('pending');
      expect(reads.at(-1)).toEqual([481, 482]);
    });

    it('should send no page request beyond its refetch when a write lands while the further page loads', async () => {
      const { invalidate } = await renderSnapshot();
      const { requested, release } = serveGrownList(() =>
        pagedResponse({ body: [movieListItem(482)], page: 2, pageCount: 2 })
      );
      const loading = invalidate(LIST_ACTION);
      await requested;

      const requests = await captureRequests(async () => {
        const write = invalidate(LIST_ACTION);
        release();
        await Promise.all([loading, write]);
      }, { pathIncludes: '/items' });

      expect(requests).toHaveLength(2);
    });

    it('should send each page once when two writes land while a list nothing shows refetches', async () => {
      const {
        invalidate,
        subscription,
        waitForUnobserved,
        waitForLateRequests,
      } = await renderSnapshot();
      const secondPage = () =>
        pagedResponse({ body: [movieListItem(482)], page: 2, pageCount: 2 });
      serveGrownList(secondPage).release();
      await invalidate(LIST_ACTION);
      const { requested, release } = serveGrownList(secondPage);

      const requests = await captureRequests(async () => {
        const refetch = invalidate(LIST_ACTION);
        await requested;
        subscription.unsubscribe();
        await waitForUnobserved({ queryKey: LIST_QUERY.queryKey });
        const writes = [invalidate(LIST_ACTION), invalidate(LIST_ACTION)];
        release();
        await Promise.all([refetch, ...writes]);
        await waitForLateRequests();
      }, { pathIncludes: '/items' });

      expect(requests).toHaveLength(2);
    });

    it('should stop waiting when the further page fails', async () => {
      const { invalidate } = await renderSnapshot();
      const { release, requests } = serveGrownList(notFound);
      release();

      await invalidate(LIST_ACTION);

      expect(requests).toHaveLength(1);
    });

    it('should stop waiting when nothing reads the Query any more', async () => {
      const { invalidate, waitForUnobserved, subscription } =
        await renderSnapshot();
      const { requested, release, requests } = serveGrownList(() =>
        pagedResponse({ body: [movieListItem(482)], page: 2, pageCount: 2 })
      );

      const invalidation = invalidate(LIST_ACTION);
      await requested;
      subscription.unsubscribe();
      await waitForUnobserved({ queryKey: LIST_QUERY.queryKey });
      await invalidation;
      release();

      expect(requests).toHaveLength(1);
    });
  });

  describe('the reads of a query by its key', () => {
    const OTHER_QUERY = probeQuery({
      key: 'invalidatorOther',
      path: SECOND_PATH,
      ttl: time.hours(1),
      invalidations: [],
    });

    async function renderLasting() {
      const requests: string[] = [];
      const hold = holdResponse(() => HttpResponse.json(FIRST_PATH));
      server.use(
        http.get(FIRST_URL, () => {
          requests.push(FIRST_PATH);
          return hold.answer();
        }),
      );
      serve(SECOND_PATH, () => {
        requests.push(SECOND_PATH);
      });
      const store = await renderStore(() => ({
        ...useInvalidator(),
        waitForUnobserved: useWaitForUnobserved(),
        waitForLateRequests: useWaitForLateRequests(),
        lasting: createTestBedQuery(lastingQuery()),
        other: createTestBedQuery(OTHER_QUERY()),
      }));
      const mount = store.lasting.subscribe();
      subscriptions.push(mount);
      await hold.requested;

      const hide = () => {
        mount.unsubscribe();
        return store.waitForUnobserved({ queryKey: lastingQuery().queryKey });
      };
      const showAgain = async () => {
        await hide();
        subscriptions.push(store.lasting.subscribe());
        await store.waitForLateRequests();
      };
      return { ...store, requests, release: hold.release, hide, showAgain };
    }

    it('should read nothing at once, and a read on screen again when it is next shown', async () => {
      const { markStale, waitForLateRequests, ...store } =
        await renderLasting();
      store.release();
      await waitForSuccess(store.lasting);

      markStale(LASTING_KEY);
      await waitForLateRequests();
      expect(store.requests).toEqual([FIRST_PATH]);

      await store.showAgain();
      expect(store.requests).toEqual([FIRST_PATH, FIRST_PATH]);
    });

    it('should mark a read on its way again once it settles, and read it only when it is next shown', async () => {
      const { markStale, waitForLateRequests, ...store } =
        await renderLasting();

      markStale(LASTING_KEY);
      store.release();
      await waitForSuccess(store.lasting);
      await waitForLateRequests();
      expect(store.requests).toEqual([FIRST_PATH]);

      await store.showAgain();
      expect(store.requests).toEqual([FIRST_PATH, FIRST_PATH]);
    });

    it('should leave the reads of another query fresh', async () => {
      const { markStale, waitForLateRequests, ...store } =
        await renderLasting();
      store.release();
      const mount = store.other.subscribe();
      await waitForSuccess(store.other);
      mount.unsubscribe();
      await store.waitForUnobserved({ queryKey: OTHER_QUERY().queryKey });

      markStale(LASTING_KEY);
      subscriptions.push(store.other.subscribe());
      await waitForLateRequests();

      expect(store.requests).toEqual([FIRST_PATH, SECOND_PATH]);
    });

    it('should read one on screen again at once, once alone', async () => {
      const { readAgain, waitForLateRequests, ...store } =
        await renderLasting();
      store.release();
      await waitForSuccess(store.lasting);

      readAgain(LASTING_KEY);
      await waitForLateRequests();

      expect(store.requests).toEqual([FIRST_PATH, FIRST_PATH]);
    });

    it('should read one on its way again once it settles', async () => {
      const { readAgain, waitForLateRequests, ...store } =
        await renderLasting();

      readAgain(LASTING_KEY);
      store.release();
      await waitForSuccess(store.lasting);
      await waitForLateRequests();

      expect(store.requests).toEqual([FIRST_PATH, FIRST_PATH]);
    });

    it('should read one off screen again only when it is next shown', async () => {
      const { readAgain, waitForLateRequests, ...store } =
        await renderLasting();
      store.release();
      await waitForSuccess(store.lasting);
      await store.hide();

      readAgain(LASTING_KEY);
      await waitForLateRequests();
      expect(store.requests).toEqual([FIRST_PATH]);

      await store.showAgain();
      expect(store.requests).toEqual([FIRST_PATH, FIRST_PATH]);
    });
  });
});
