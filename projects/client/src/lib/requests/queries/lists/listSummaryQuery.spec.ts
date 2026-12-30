import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ListSummaryRef } from '$lib/requests/models/ListRef.ts';
import { FOREIGN_LIST_CASE } from '$mocks/data/lists/FOREIGN_LIST_CASE.ts';
import { OFFICIAL_LIST_CASE } from '$mocks/data/lists/OFFICIAL_LIST_CASE.ts';
import { OFFICIAL_LIST_SLUG_PATH } from '$mocks/data/lists/OFFICIAL_LIST_SLUG_PATH.ts';
import { OFFICIAL_LIST_SLUG_URL } from '$mocks/data/lists/OFFICIAL_LIST_SLUG_URL.ts';
import { SHARED_LIST } from '$mocks/data/lists/SHARED_LIST.ts';
import { SHARED_LIST_BY_ID } from '$mocks/data/lists/SHARED_LIST_BY_ID.ts';
import { COLLABORATIONS_URL } from '$mocks/data/users/COLLABORATIONS_URL.ts';
import { CollaborationListsResponseMock } from '$mocks/data/users/response/CollaborationListsResponseMock.ts';
import { SHARED_LIST_RESPONSE } from '$mocks/data/users/SHARED_LIST_RESPONSE.ts';
import { SHARED_MEDIA_LIST } from '$mocks/data/users/SHARED_MEDIA_LIST.ts';
import { noContent } from '$mocks/noContent.ts';
import { server } from '$mocks/server.ts';
import { describeListCacheEntries } from '$test/beds/query/describeListCacheEntries.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { http } from 'msw';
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
  return readFetchedData(listSummaryQuery({ list }));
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
      server.use(http.get(url, noContent));

      expect(await readSummary(list)).toBeNull();
    });
  });

  describe('a private List shared with the viewer', () => {
    it.each([
      ['slug', SHARED_LIST],
      ['numeric id', SHARED_LIST_BY_ID],
    ])(
      "should read a List named by its %s from the viewer's collaborations",
      async (_name, list) => {
        expect(await readSummary(list)).toEqual(SHARED_MEDIA_LIST);
      },
    );

    it("should ask for the collaborations with their images, after the List's own summary", async () => {
      const searches = recordSearches(
        COLLABORATIONS_URL,
        CollaborationListsResponseMock,
      );

      const requests = await captureRequests(() => readSummary(SHARED_LIST), {
        pathIncludes: '/lists/',
      });

      expect(requests).toEqual([
        `GET /users/${SHARED_LIST.user}/lists/${SHARED_LIST.slug}/`,
        'GET /users/me/lists/collaborations',
      ]);
      expect(searches.map((search) => search.get('extended'))).toEqual([
        'images',
      ]);
    });

    it('should read the List of that slug over one of that numeric id', async () => {
      const byId = {
        ...SHARED_LIST_RESPONSE,
        ids: { trakt: 1984, slug: 'novels' },
      };
      const bySlug = {
        ...SHARED_LIST_RESPONSE,
        ids: { trakt: 451, slug: '1984' },
      };
      recordSearches(COLLABORATIONS_URL, [byId, bySlug]);

      expect(await readSummary({ ...SHARED_LIST, slug: '1984' }))
        .toMatchObject({ id: 451, slug: '1984' });
    });

    describe.each([
      ['another owner', 'kim_kitsuragi'],
      ['an owner the API gives no slug', undefined],
    ])('when the collaboration is of %s', (_owner, slug) => {
      it.each([
        ['slug', SHARED_LIST],
        ['numeric id', SHARED_LIST_BY_ID],
      ])('should read a List of the same %s as null', async (_name, list) => {
        const { user } = SHARED_LIST_RESPONSE;
        recordSearches(COLLABORATIONS_URL, [
          {
            ...SHARED_LIST_RESPONSE,
            user: { ...user, ids: { ...user.ids, slug } },
          },
        ]);

        expect(await readSummary(list)).toBeNull();
      });
    });

    it('should read a List as null when the collaborations have no content', async () => {
      server.use(http.get(COLLABORATIONS_URL, noContent));

      expect(await readSummary(SHARED_LIST)).toBeNull();
    });

    it("should fail with the collaborations read's status when that read fails", async () => {
      failOnce(COLLABORATIONS_URL, rateLimited());

      const result = await readFetchedResult(() =>
        createTestBedQuery(listSummaryQuery({ list: SHARED_LIST }))
      );

      expect(result).toMatchObject({
        isError: true,
        error: { detail: { status: 429 } },
      });
    });
  });

  it('should read no collaborations for a missing official list', async () => {
    const { url, path } = OFFICIAL_LIST_CASE.summaryRead;
    server.use(http.get(url, noContent));

    const requests = await captureRequests(
      () => readSummary(OFFICIAL_LIST_CASE.list),
      { pathIncludes: '/lists/' },
    );

    expect(requests).toEqual([`GET ${path}`]);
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
