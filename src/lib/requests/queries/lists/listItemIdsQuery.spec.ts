import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { ITEMS_URL } from '$mocks/data/users/ITEMS_URL.ts';
import { LIST_ID } from '$mocks/data/users/LIST_ID.ts';
import { LIST_REF } from '$mocks/data/users/LIST_REF.ts';
import { ListItemIdsMappedMock } from '$mocks/data/users/mapped/ListItemIdsMappedMock.ts';
import { ListItemIdsResponseMock } from '$mocks/data/users/response/ListItemIdsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { describePersonalListCacheEntries } from '$test/beds/query/describePersonalListCacheEntries.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { listItemIdsQuery } from './listItemIdsQuery.ts';

function recordUrls() {
  const requestedUrls: URL[] = [];
  server.use(
    http.get(ITEMS_URL, ({ request }) => {
      requestedUrls.push(new URL(request.url));
      return HttpResponse.json(ListItemIdsResponseMock);
    }),
  );

  return requestedUrls;
}

describePersonalListCacheEntries({
  name: 'listItemIdsQuery: cache entries',
  query: (list) => listItemIdsQuery({ list }),
});

describe('listItemIdsQuery', () => {
  it('should request 250 items of every type without extended info', async () => {
    const requestedUrls = recordUrls();

    await readFetchedEntries(listItemIdsQuery({ list: LIST_REF }));

    expect(requestedUrls.map((url) => url.pathname)).toEqual([
      `/users/me/lists/${LIST_ID}/items/movie,show,season,episode`,
    ]);
    expect(requestedUrls.map((url) => url.searchParams.get('page')))
      .toEqual(['1']);
    expect(requestedUrls.map((url) => url.searchParams.get('limit')))
      .toEqual([String(MAX_PAGE_LIMIT)]);
    expect(requestedUrls.map((url) => url.searchParams.has('extended')))
      .toEqual([false]);
  });

  it('should map each item to its own type and trakt id', async () => {
    const result = await readFetchedEntries(
      listItemIdsQuery({ list: LIST_REF }),
    );

    expect(result).toEqual(ListItemIdsMappedMock);
  });

  it('should refetch when an item is listed in this list', async () => {
    const invalidate = await observeInvalidation(() =>
      createTestBedInfiniteQuery(listItemIdsQuery({ list: LIST_REF }))
    );

    const requests = await invalidate(InvalidateAction.ListedIn(LIST_ID));

    expect(requests).toEqual([
      `GET /users/me/lists/${LIST_ID}/items/movie,show,season,episode`,
    ]);
  });

  it('should not refetch when an item is listed in another list', async () => {
    const invalidate = await observeInvalidation(() =>
      createTestBedInfiniteQuery(listItemIdsQuery({ list: LIST_REF }))
    );

    const requests = await invalidate(
      InvalidateAction.ListedIn(6789),
      InvalidateAction.Listed,
    );

    expect(requests).toEqual([]);
  });

  it('should cache each start page apart', () => {
    expect(listItemIdsQuery({ list: LIST_REF, page: 2 }).queryKey)
      .not.toEqual(listItemIdsQuery({ list: LIST_REF, page: 1 }).queryKey);
  });
});
