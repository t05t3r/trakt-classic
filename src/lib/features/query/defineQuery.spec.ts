import { api, type ApiParams } from '#lib/requests/api.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import {
  type PageMeta,
  PaginatableSchemaFactory,
} from '#lib/requests/models/Paginatable.ts';
import { setMarker } from '#lib/utils/date/marker.ts';
import { ITEMS_URL } from '#mocks/data/users/ITEMS_URL.ts';
import { LIST_ID } from '#mocks/data/users/LIST_ID.ts';
import { server } from '#mocks/server.ts';
import { createTestBedInfiniteQuery } from '#test/beds/query/createTestBedInfiniteQuery.ts';
import { createTestBedQuery } from '#test/beds/query/createTestBedQuery.ts';
import { observeInvalidation } from '#test/beds/query/observeInvalidation.ts';
import { readFetchedData } from '#test/beds/query/readFetchedData.ts';
import { readFetchedResult } from '#test/beds/query/readFetchedResult.ts';
import { movieListItem } from '#test/beds/request/movieListItem.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { http, HttpResponse } from 'msw';
import { filter, firstValueFrom } from 'rxjs';
import { describe, expect, it, onTestFinished } from 'vitest';
import { z, type ZodType } from 'zod';
import { defineInfiniteQuery, defineQuery } from './defineQuery.ts';
import { useAllPagesInfiniteQuery } from './_internal/useAllPagesInfiniteQuery.ts';
import { hasFetchStatus } from './hasFetchStatus.ts';

type PagedResult = {
  data?: unknown;
  isFetchingNextPage: boolean;
  hasNextPage: boolean;
  isFetchNextPageError: boolean;
};

const hasStoppedPaging = (query: PagedResult) =>
  query.isFetchNextPageError ||
  (query.data !== undefined && !query.isFetchingNextPage && !query.hasNextPage);

const ITEM = movieListItem(481);
const LAST_PAGE = 3;
// A 4xx fails the next page without a retry, so a page loop ends, not hangs.
const MAX_REQUESTS = LAST_PAGE + 2;

type SpecItemsQueryParams = {
  key: string;
  pageMeta: PageMeta;
};

const defineSpecItemsQuery = ({ key, pageMeta }: SpecItemsQueryParams) =>
  defineInfiniteQuery({
    key,
    invalidations: [],
    dependencies: [],
    request: ({ fetch, page = 1 }: ApiParams & { page?: number }) =>
      api({ fetch })
        .users
        .lists
        .list
        .items
        .all({
          params: { id: 'me', list_id: String(LIST_ID) },
          query: { page, limit: 1 },
        }),
    mapper: (response) => ({
      entries: response.body,
      page: pageMeta,
    }),
    schema: PaginatableSchemaFactory(z.unknown()),
    ttl: null,
  });

const specInfiniteItemsQuery = defineSpecItemsQuery({
  key: 'defineInfiniteQuerySpecItems',
  pageMeta: { type: 'infinite', current: 1 },
});

const specPaginatedItemsQuery = defineSpecItemsQuery({
  key: 'defineInfiniteQuerySpecPaginatedItems',
  pageMeta: { type: 'paginated', current: 1, total: LAST_PAGE },
});

function serveItems(respond: (page: number) => unknown[]) {
  const requestedPages: number[] = [];
  server.use(
    http.get(ITEMS_URL, ({ request }) => {
      const page = Number(new URL(request.url).searchParams.get('page'));
      requestedPages.push(page);

      if (requestedPages.length >= MAX_REQUESTS) {
        return notFound();
      }

      return HttpResponse.json(respond(page));
    }),
  );

  return requestedPages;
}

async function fetchAllPages(
  options: ReturnType<ReturnType<typeof defineSpecItemsQuery>>,
) {
  const query = await renderStore(() => useAllPagesInfiniteQuery(options));
  const subscription = query.subscribe();
  onTestFinished(() => subscription.unsubscribe());

  await firstValueFrom(
    query.pipe(filter(hasStoppedPaging)),
  );
}

describe('defineInfiniteQuery', () => {
  it('should request each page once in order until an empty page when the page meta has no total', async () => {
    const requestedPages = serveItems((page) => page < LAST_PAGE ? [ITEM] : []);

    await fetchAllPages(specInfiniteItemsQuery());

    expect(requestedPages).toEqual([1, 2, 3]);
  });

  it('should stop at the page total when every page reads as the first', async () => {
    const requestedPages = serveItems(() => [ITEM]);

    await fetchAllPages(specPaginatedItemsQuery());

    expect(requestedPages).toEqual([1, 2, 3]);
  });
});

type SpecListParams = ApiParams & { listId: string; page?: number };

const SPEC_LIST_URL = 'http://localhost/define-query-spec';

const specListRequest = async (
  { fetch = globalThis.fetch }: SpecListParams,
) => {
  await fetch(SPEC_LIST_URL);
  return { status: 200, body: [] };
};

const specListInvalidations = (
  { listId }: SpecListParams,
) => [InvalidateAction.ListedIn(listId)];

const specListQuery = defineQuery({
  key: 'defineQuerySpecList',
  invalidations: specListInvalidations,
  dependencies: (params) => [params.listId],
  request: specListRequest,
  mapper: (response) => response.body,
  schema: z.array(z.unknown()),
  ttl: null,
});

const specListPagesQuery = defineInfiniteQuery({
  key: 'defineQuerySpecListPages',
  invalidations: specListInvalidations,
  dependencies: (params) => [params.listId, params.page],
  request: specListRequest,
  mapper: (response) => ({
    entries: response.body,
    page: { type: 'paginated' as const, current: 1, total: 1 },
  }),
  schema: PaginatableSchemaFactory(z.unknown()),
  ttl: null,
});

describe('invalidations given by params', () => {
  it.each([
    {
      name: 'a query',
      factory: () => createTestBedQuery(specListQuery({ listId: 'own' })),
    },
    {
      name: 'an infinite query',
      factory: () =>
        createTestBedInfiniteQuery(specListPagesQuery({ listId: 'own' })),
    },
  ])(
    'should refetch $name only when an item is listed in its list',
    async ({ factory }) => {
      server.use(http.get(SPEC_LIST_URL, () => HttpResponse.json([])));
      const invalidate = await observeInvalidation(factory);

      expect(await invalidate(InvalidateAction.ListedIn('other'))).toEqual([]);
      expect(await invalidate(InvalidateAction.ListedIn('own'))).toEqual([
        'GET /define-query-spec',
      ]);
    },
  );

  it('should mark a request with the markers its params give', async () => {
    const urls: string[] = [];
    const fetch = (input: RequestInfo | URL) => {
      urls.push(`${input}`);
      return Promise.resolve(Response.json([]));
    };
    const query = specListQuery({ listId: 'marker-own', fetch });

    await readFetchedData(query);
    setMarker(InvalidateAction.ListedIn('marker-other'));
    await readFetchedData(query);
    setMarker(InvalidateAction.ListedIn('marker-own'));
    await readFetchedData(query);

    expect(urls.at(1)).toBe(urls.at(0));
    expect(urls.at(2)).not.toBe(urls.at(0));
  });
});

describe('defineQuery: an answer with no content', () => {
  const specEmptyQuery = <TOutput extends ZodType>(schema: TOutput) =>
    defineQuery({
      key: 'defineQuerySpecEmpty',
      invalidations: [],
      dependencies: [],
      request: () => Promise.resolve({ status: 204, body: undefined }),
      mapper: () => {
        throw new Error('An answer with no content reached the mapper');
      },
      schema,
      ttl: null,
    });

  it('should read as null when the schema accepts null', async () => {
    expect(await readFetchedData(specEmptyQuery(z.string().nullable())()))
      .toBeNull();
  });

  it('should fail when the schema does not accept null', async () => {
    const { error } = await readFetchedResult(() =>
      createTestBedQuery(specEmptyQuery(z.string())())
    );

    expect(error).toSatisfy((failure) => hasFetchStatus(failure, 204));
  });
});
