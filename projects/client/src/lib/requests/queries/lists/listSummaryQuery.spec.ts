import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ListSummaryRef } from '$lib/requests/models/ListRef.ts';
import { FOREIGN_LIST_CASE } from '$mocks/data/lists/FOREIGN_LIST_CASE.ts';
import { OFFICIAL_LIST_CASE } from '$mocks/data/lists/OFFICIAL_LIST_CASE.ts';
import { OFFICIAL_LIST_SLUG_PATH } from '$mocks/data/lists/OFFICIAL_LIST_SLUG_PATH.ts';
import { OFFICIAL_LIST_SLUG_URL } from '$mocks/data/lists/OFFICIAL_LIST_SLUG_URL.ts';
import { server } from '$mocks/server.ts';
import { describeListCacheEntries } from '$test/beds/query/describeListCacheEntries.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { listSummaryQuery } from './listSummaryQuery.ts';

const KINDS = [
  FOREIGN_LIST_CASE,
  OFFICIAL_LIST_CASE,
  {
    ...OFFICIAL_LIST_CASE,
    name: 'an official List by slug',
    list: {
      kind: 'official',
      id: OFFICIAL_LIST_CASE.summaryRead.response.ids.slug,
    },
    summaryRead: {
      ...OFFICIAL_LIST_CASE.summaryRead,
      url: OFFICIAL_LIST_SLUG_URL,
      path: OFFICIAL_LIST_SLUG_PATH,
    },
  },
] as const;

function readSummary(list: ListSummaryRef) {
  return runQuery({
    factory: () => createTestBedQuery(listSummaryQuery({ list })),
    waitFor: (result) => result.isFetched,
  }).then((result) => result.data);
}

function observeSummary(list: ListSummaryRef) {
  return observeInvalidation(() =>
    createTestBedQuery(listSummaryQuery({ list }))
  );
}

describe('listSummaryQuery', () => {
  describe.each(KINDS)('$name', ({ list, summaryRead }) => {
    const { url, path, response, mapped } = summaryRead;

    it('should read the summary of the list', async () => {
      expect(await readSummary(list)).toEqual(mapped);
    });

    it('should ask for the list with its images', async () => {
      const searches = recordSearches(url, response);

      const requests = await captureRequests(() => readSummary(list), {
        pathIncludes: '/lists/',
      });

      expect(requests).toEqual([`GET ${path}`]);
      expect(searches.map((search) => search.get('extended'))).toEqual([
        'images',
      ]);
    });

    it('should read a missing list as null', async () => {
      server.use(
        http.get(url, () => new HttpResponse(null, { status: 204 })),
      );

      expect(await readSummary(list)).toBeNull();
    });
  });

  it('should refetch a personal list when a list is edited', async () => {
    const invalidate = await observeSummary(FOREIGN_LIST_CASE.list);

    expect(await invalidate(InvalidateAction.List.Edited)).toEqual([
      `GET ${FOREIGN_LIST_CASE.summaryRead.path}`,
    ]);
  });

  it('should refetch a personal list when an item is listed', async () => {
    const invalidate = await observeSummary(FOREIGN_LIST_CASE.list);

    expect(await invalidate(InvalidateAction.Listed)).toEqual([
      `GET ${FOREIGN_LIST_CASE.summaryRead.path}`,
    ]);
  });

  it('should not refetch a personal list when a list is liked', async () => {
    const invalidate = await observeSummary(FOREIGN_LIST_CASE.list);

    expect(await invalidate(InvalidateAction.List.Like)).toEqual([]);
  });

  it('should not refetch an official list when a list is edited, liked or listed', async () => {
    const invalidate = await observeSummary(OFFICIAL_LIST_CASE.list);

    expect(
      await invalidate(
        InvalidateAction.List.Edited,
        InvalidateAction.List.Like,
        InvalidateAction.Listed,
      ),
    ).toEqual([]);
  });
});

describeListCacheEntries({
  name: 'listSummaryQuery: cache entries',
  query: (list) => listSummaryQuery({ list }),
});
