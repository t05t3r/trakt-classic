import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { PersonalListRef } from '$lib/requests/models/ListRef.ts';
import { listItemIdsQuery } from '$lib/requests/queries/lists/listItemIdsQuery.ts';
import { listItemsQuery } from '$lib/requests/queries/lists/listItemsQuery.ts';
import { toPersonalListRef } from '$lib/requests/toPersonalListRef.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { SIGNED_IN_ALIAS } from '$lib/utils/url/SIGNED_IN_ALIAS.ts';
import { OWN_LIST_BY_ID } from '$mocks/data/lists/OWN_LIST_BY_ID.ts';
import { SHARED_LIST } from '$mocks/data/lists/SHARED_LIST.ts';
import { SHARED_LIST_BY_ID } from '$mocks/data/lists/SHARED_LIST_BY_ID.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { MATRIX } from '$mocks/data/media-actions/MATRIX.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { SILO_SEASON } from '$mocks/data/media-actions/SILO_SEASON.ts';
import { showIdsBody } from '$mocks/data/sync/showIdsBody.ts';
import { LIST_RESPONSE } from '$mocks/data/users/LIST_RESPONSE.ts';
import { listItemsUrl } from '$mocks/data/users/listItemsUrl.ts';
import { LISTS_EXACT_URL } from '$mocks/data/users/LISTS_EXACT_URL.ts';
import { SHARED_ITEMS_URL } from '$mocks/data/users/SHARED_ITEMS_URL.ts';
import { server } from '$mocks/server.ts';
import { toastTexts } from '$test/beds/feedback/toastTexts.ts';
import { describeKeptWrite } from '$test/beds/media-actions/describeKeptWrite.ts';
import { NEGATIVE_CLAIM_WINDOW } from '$test/beds/promise/NEGATIVE_CLAIM_WINDOW.ts';
import { settleWithin } from '$test/beds/promise/settleWithin.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { movieListItem } from '$test/beds/request/movieListItem.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { recordBodies } from '$test/beds/request/recordBodies.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { collectDistinctStates } from '$test/beds/store/collectDistinctStates.ts';
import { showListItem } from '$test/beds/request/showListItem.ts';
import { readKnown } from '$test/beds/store/readKnown.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { waitForSuccess } from '$test/beds/query/waitForSuccess.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { http, HttpResponse, type JsonBodyType } from 'msw';
import { firstValueFrom } from 'rxjs';
import { describe, expect, it, onTestFinished } from 'vitest';
import {
  type ListMembershipStoreProps,
  useListMembership,
} from './useListMembership.ts';
import { usePersonalLists } from './usePersonalLists.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';

const OTHER_LIST = toPersonalListRef(SIGNED_IN_ALIAS, 6789);
const ITEMS_URL = listItemsUrl(OWN_LIST_BY_ID.slug);
const ITEMS_PATH =
  `/users/me/lists/${OWN_LIST_BY_ID.slug}/items/movie,show,season,episode`;

// A bound surface keeps the snapshot query active, so a write refetches it.
async function renderBound(props: ListMembershipStoreProps) {
  const store = await renderStore(() => useListMembership(props));
  const subscription = store.isListed.subscribe();
  onTestFinished(() => subscription.unsubscribe());
  await readKnown(store.isListed);

  return store;
}

// Two rows in one store share a QueryClient, as two rows on a page do.
async function renderBoundPair() {
  const store = await renderStore(() => ({
    first: useListMembership({ list: OWN_LIST_BY_ID, ...SILO }),
    second: useListMembership({ list: OTHER_LIST, ...MATRIX }),
    personalLists: usePersonalLists().status,
    invalidate: useInvalidator().invalidate,
    waitForQueriesIdle: useWaitForQueriesIdle(),
  }));
  const subscriptions = [
    store.first.isListed.subscribe(),
    store.second.isListed.subscribe(),
    store.personalLists.subscribe(),
  ];
  onTestFinished(() => subscriptions.forEach((sub) => sub.unsubscribe()));
  await Promise.all([
    readKnown(store.first.isListed),
    readKnown(store.second.isListed),
    nextOf(store.personalLists, 'ready'),
  ]);

  return store;
}

describe('store: useListMembership', () => {
  it('should read a listed movie from the list snapshot', async () => {
    const { isListed } = await renderBound({ list: OWN_LIST_BY_ID, ...MATRIX });

    expect(await firstValueFrom(isListed)).toBe(true);
  });

  it('should read a listed season by its own id, not its show', async () => {
    servePaged({
      url: `${ITEMS_URL}*`,
      body: [{
        type: 'season',
        season: { number: 1, ids: { trakt: SILO_SEASON.id } },
        show: { title: 'Silo', ids: { trakt: SILO.id } },
      }],
    });
    const season = await renderBound({ list: OWN_LIST_BY_ID, ...SILO_SEASON });
    const show = await renderBound({ list: OWN_LIST_BY_ID, ...SILO });

    expect(await firstValueFrom(show.isListed)).toBe(false);
    expect(await firstValueFrom(season.isListed)).toBe(true);
  });

  it('should read an item from a later page of the list', async () => {
    server.use(
      http.get(`${ITEMS_URL}*`, ({ request }) => {
        const page = new URL(request.url).searchParams.get('page') ?? '1';
        return pagedResponse({
          body: page === '1'
            ? [movieListItem(MATRIX.id)]
            : [showListItem(SILO.id)],
          page: Number(page),
          pageCount: 2,
        });
      }),
    );
    const { isListed } = await renderBound({ list: OWN_LIST_BY_ID, ...SILO });

    expect(await firstValueFrom(isListed)).toBe(true);
  });

  it('should read membership per list', async () => {
    servePaged({
      url: `${listItemsUrl(OTHER_LIST.slug)}*`,
      body: [showListItem(SILO.id)],
    });
    const inList = await renderBound({ list: OWN_LIST_BY_ID, ...MATRIX });
    const inOtherList = await renderBound({ list: OTHER_LIST, ...MATRIX });
    const otherListSilo = await renderBound({ list: OTHER_LIST, ...SILO });

    expect(await firstValueFrom(inList.isListed)).toBe(true);
    expect(await firstValueFrom(inOtherList.isListed)).toBe(false);
    expect(await firstValueFrom(otherListSilo.isListed)).toBe(true);
  });

  it('should show the addition while the request is in flight, then keep it from the refetch', async () => {
    const items: unknown[] = [movieListItem(MATRIX.id)];
    servePaged({ url: `${ITEMS_URL}*`, body: items });
    const { add, isListed, isUpdating } = await renderBound({
      list: OWN_LIST_BY_ID,
      ...SILO,
    });
    const inFlight = recordBodies(ITEMS_URL, {
      answer: () => {
        items.push(showListItem(SILO.id));
        return new HttpResponse(null, { status: 201 });
      },
      reads: [isListed, isUpdating],
    });

    const requests = await captureRequests(() => add());

    expect(inFlight).toEqual([
      showIdsBody(SILO.id),
      true,
      true,
    ]);
    expect(requests).toEqual([
      toRequestLabel('POST', ITEMS_URL),
      `GET ${ITEMS_PATH}`,
    ]);
    expect(await firstValueFrom(isUpdating)).toBe(false);
    expect(await firstValueFrom(isListed)).toBe(true);
  });

  it('should hold the addition until the refetched list reaches the row', async () => {
    const items: unknown[] = [movieListItem(MATRIX.id)];
    const answerItems = () => pagedResponse({ body: items });
    const refetch = holdResponse(answerItems);
    const posted = { done: false };
    server.use(
      http.get(`${ITEMS_URL}*`, () => {
        if (!posted.done) return answerItems();
        return refetch.answer();
      }),
      http.post(ITEMS_URL, () => {
        items.push(showListItem(SILO.id));
        posted.done = true;
        return new HttpResponse(null, { status: 201 });
      }),
    );
    const { add, isListed, isUpdating } = await renderBound({
      list: OWN_LIST_BY_ID,
      ...SILO,
    });
    const listedStates = collectDistinctStates(isListed);
    const updatingStates = collectDistinctStates(isUpdating);

    const added = add();
    await refetch.requested;
    expect(await firstValueFrom(isListed)).toBe(true);
    // A held refetch keeps a correct add pending, so the window only bounds the wait.
    expect(await settleWithin(added, NEGATIVE_CLAIM_WINDOW)).toBe('pending');
    refetch.release();
    await added;

    expect(listedStates).toEqual([false, true]);
    expect(updatingStates).toEqual([false, true, false]);
  });

  it('should hold an addition until its own refetch lands when another list is toggled', async () => {
    const items: unknown[] = [movieListItem(MATRIX.id)];
    const answerItems = () => pagedResponse({ body: items });
    const refetch = holdResponse(answerItems);
    const posted = { done: false };
    server.use(
      http.get(`${ITEMS_URL}*`, () => {
        if (!posted.done) return answerItems();
        return refetch.answer();
      }),
      http.post(ITEMS_URL, () => {
        posted.done = true;
        return new HttpResponse(null, { status: 201 });
      }),
    );
    const { first, second } = await renderBoundPair();
    const listedStates = collectDistinctStates(first.isListed);

    const added = first.add();
    await refetch.requested;
    const secondAdded = await second.add();
    const whileRefetching = [
      await settleWithin(added, NEGATIVE_CLAIM_WINDOW),
      await firstValueFrom(first.isUpdating),
      await firstValueFrom(first.isListed),
    ];
    items.push(showListItem(SILO.id));
    refetch.release();

    expect([await added, secondAdded]).toEqual([true, true]);
    expect(whileRefetching).toEqual(['pending', true, true]);
    expect(listedStates).toEqual([false, true]);
  });

  it("should refetch its own list's items and the personal lists, not another list's items", async () => {
    const { first } = await renderBoundPair();

    const requests = await captureRequests(() => first.add());

    expect(requests.at(0)).toBe(toRequestLabel('POST', ITEMS_URL));
    expect(requests.toSorted()).toEqual([
      'GET /users/me/lists',
      `GET ${ITEMS_PATH}`,
      toRequestLabel('POST', ITEMS_URL),
    ]);
  });

  it('should end with the written lists when a lists refetch is in flight', async () => {
    const posted = { done: false };
    const refetch = holdResponse((body: JsonBodyType) =>
      pagedResponse({ body })
    );
    const { first, personalLists, invalidate, waitForQueriesIdle } =
      await renderBoundPair();
    server.use(
      http.get(LISTS_EXACT_URL, () => {
        const body = [{ ...LIST_RESPONSE, item_count: posted.done ? 2 : 1 }];
        if (posted.done) return pagedResponse({ body });
        return refetch.answer(body);
      }),
      http.post(ITEMS_URL, () => {
        posted.done = true;
        return new HttpResponse(null, { status: 201 });
      }),
    );

    const refetching = invalidate(InvalidateAction.Listed);
    await refetch.requested;
    await first.add();
    refetch.release();
    await refetching;
    await waitForQueriesIdle();

    const { data } = await nextOf(personalLists, 'ready');
    expect(data.map((list) => list.count)).toEqual([2]);
  });

  it('should show the removal while the request is in flight', async () => {
    const { remove, isListed } = await renderBound({
      list: OWN_LIST_BY_ID,
      ...MATRIX,
    });
    const inFlight = recordBodies(`${ITEMS_URL}/remove`, {
      reads: [isListed],
    });

    const requests = await captureRequests(() => remove());

    expect(inFlight).toEqual([
      { movies: [{ ids: { trakt: MATRIX.id } }] },
      false,
    ]);
    expect(requests).toEqual([
      toRequestLabel('POST', `${ITEMS_URL}/remove`),
      `GET ${ITEMS_PATH}`,
    ]);
  });

  it('should add a season with a season body', async () => {
    const { add } = await renderBound({ list: OWN_LIST_BY_ID, ...SILO_SEASON });
    const bodies = recordBodies(ITEMS_URL, { status: 201 });

    await add();

    expect(bodies).toEqual([{ seasons: [{ ids: { trakt: SILO_SEASON.id } }] }]);
  });

  it('should roll back and show the error toast when the request fails', async () => {
    server.use(
      http.post(
        `${ITEMS_URL}/remove`,
        () => new HttpResponse(null, { status: 500 }),
      ),
    );
    const { remove, isListed, isUpdating } = await renderBound({
      list: OWN_LIST_BY_ID,
      ...MATRIX,
    });

    await remove();

    expect(await firstValueFrom(isListed)).toBe(true);
    expect(await firstValueFrom(isUpdating)).toBe(false);
    expect(toastTexts()).toEqual([FAILED_WRITE_TOAST]);
  });

  describe('loading signal', () => {
    it('should read a Target as not known while the list loads', async () => {
      holdRequest({
        method: 'get',
        url: `${ITEMS_URL}*`,
      });
      const { isListed } = await renderStore(() =>
        useListMembership({ list: OWN_LIST_BY_ID, ...MATRIX })
      );

      expect(await firstValueFrom(isListed)).toBeUndefined();
    });

    it('should keep the snapshot while an add grows the list past one page', async () => {
      const { matrix, silo } = await renderStore(() => ({
        matrix: useListMembership({ list: OWN_LIST_BY_ID, ...MATRIX }),
        silo: useListMembership({ list: OWN_LIST_BY_ID, ...SILO }),
      }));
      const bound = matrix.isListed.subscribe();
      onTestFinished(() => bound.unsubscribe());
      await readKnown(matrix.isListed);
      const states = collectDistinctStates(matrix.isListed);
      const secondPage = holdResponse(() =>
        pagedResponse({ body: [], page: 2, pageCount: 2 })
      );
      serveTwoPages({
        url: `${ITEMS_URL}*`,
        first: [movieListItem(MATRIX.id)],
        second: secondPage.answer,
      });

      const adding = silo.add();
      await secondPage.requested;
      const whileFetching = await firstValueFrom(matrix.isListed);
      secondPage.release();
      await adding;

      expect(whileFetching).toBe(true);
      expect(states).toEqual([true]);
    });

    it('should settle on the pages it has when a further page fails', async () => {
      serveTwoPages({
        url: `${ITEMS_URL}*`,
        first: [movieListItem(MATRIX.id)],
        second: () => new HttpResponse(null, { status: 500 }),
      });
      const { matrix, silo } = await renderStore(() => ({
        matrix: useListMembership({ list: OWN_LIST_BY_ID, ...MATRIX }),
        silo: useListMembership({ list: OWN_LIST_BY_ID, ...SILO }),
      }));

      const settled = await readKnown(matrix.isListed);

      expect(settled).toBe(true);
      expect(await firstValueFrom(silo.isListed)).toBe(false);
    });
  });

  describe('status', () => {
    it("should read the list's items once for the flag and the status", async () => {
      const requests = await captureRequests(async () => {
        const { isListed, status } = await renderBound({
          list: OWN_LIST_BY_ID,
          ...MATRIX,
        });
        await nextOf(status, 'ready');
        expect(await firstValueFrom(isListed)).toBe(true);
      }, { pathIncludes: '/items/' });

      expect(requests).toEqual([`GET ${ITEMS_PATH}`]);
    });

    it('should read as error when a further page fails, though the flag is known', async () => {
      serveTwoPages({
        url: `${ITEMS_URL}*`,
        first: [movieListItem(MATRIX.id)],
        second: () => new HttpResponse(null, { status: 500 }),
      });
      const { isListed, status } = await renderBound({
        list: OWN_LIST_BY_ID,
        ...MATRIX,
      });

      await expect(nextOf(status, 'error')).resolves.toMatchObject({
        kind: 'error',
      });
      expect(await firstValueFrom(isListed)).toBe(true);
    });
  });

  describe("another user's List", () => {
    it.each(
      [
        { action: 'add', path: 'items' },
        { action: 'remove', path: 'items/remove' },
      ] as const,
    )(
      "should $action under the List's owner and id, then read that same List's items again",
      async ({ action, path }) => {
        const store = await renderBound({ list: SHARED_LIST_BY_ID, ...SILO });

        const requests = await captureRequests(() => store[action]());

        expect(requests).toEqual([
          `POST /users/harry_du_bois/lists/97531/${path}`,
          'GET /users/harry_du_bois/lists/97531/items/movie,show,season,episode',
        ]);
      },
    );
  });

  describe("while the List's own page is open", () => {
    const PAGES: ReadonlyArray<{
      whose: string;
      list: PersonalListRef;
      page: PersonalListRef;
    }> = [
      {
        whose: "another user's List",
        list: SHARED_LIST_BY_ID,
        page: SHARED_LIST,
      },
      {
        whose: "one of the viewer's Lists",
        list: OWN_LIST_BY_ID,
        page: {
          kind: 'personal',
          user: 'harry_du_bois',
          slug: LIST_RESPONSE.ids.slug,
        },
      },
    ];

    it.each(PAGES)(
      'should settle a write to $whose, and read the page again',
      async ({ list, page }) => {
        const url = listItemsUrl(list.slug, list.user);
        const pageUrl = `${listItemsUrl(page.slug, page.user)}/shows/rank/asc`;
        const items: unknown[] = [];
        servePaged({ url: `${url}*`, body: items });
        servePaged({ url: pageUrl, body: items });
        server.use(
          http.post(url, () => {
            items.push(showListItem(SILO.id));
            return new HttpResponse(null, { status: 201 });
          }),
        );
        const { membership, pageItems } = await renderStore(() => ({
          membership: useListMembership({ list, ...SILO }),
          pageItems: useInfiniteQuery(listItemsQuery({
            list: page,
            type: 'shows',
            sortBy: 'rank',
            sortHow: 'asc',
            page: FIRST_PAGE,
          })),
        }));
        const listedStates = collectDistinctStates(membership.isListed);
        const updatingStates = collectDistinctStates(membership.isUpdating);
        collectDistinctStates(pageItems);
        await readKnown(membership.isListed);
        await waitForSuccess(pageItems);

        const requests = await captureRequests(async () => {
          expect(await membership.add()).toBe(true);
        });

        expect(listedStates).toEqual([undefined, false, true]);
        expect(updatingStates).toEqual([false, true, false]);
        expect(requests.toSorted()).toEqual([
          `${toRequestLabel('GET', url)}/movie,show,season,episode`,
          toRequestLabel('GET', pageUrl),
          toRequestLabel('POST', url),
        ].toSorted());
      },
    );
  });

  describe.each([
    {
      whose: "one of the viewer's Lists",
      list: OWN_LIST_BY_ID,
      url: ITEMS_URL,
    },
    {
      whose: "another user's List",
      list: SHARED_LIST_BY_ID,
      url: SHARED_ITEMS_URL,
    },
  ])('in $whose', ({ list, url }) => {
    describeKeptWrite({
      name: 'an addition whose refetch fails',
      store: () => {
        const { isListed, isUpdating, add, remove } = useListMembership({
          list,
          ...SILO,
        });
        return { value: isListed, isUpdating, write: add, rewrite: remove };
      },
      reader: listItemIdsQuery({ list }).queryKey,
      refetchUrl: `${url}*`,
      invalidation: InvalidateAction.ListedIn(list.slug),
      rewriteUrl: `${url}/remove`,
      values: { before: false, written: true, rewritten: false },
    });
  });
});
