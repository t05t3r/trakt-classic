import { OFFICIAL_LIST } from '$mocks/data/lists/OFFICIAL_LIST.ts';
import { OfficialListSummaryResponseMock } from '$mocks/data/lists/response/OfficialListSummaryResponseMock.ts';
import { LIST_SEARCH_URL } from '$mocks/data/search/LIST_SEARCH_URL.ts';
import { ListSearchResponseMock } from '$mocks/data/search/response/ListSearchResponseMock.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import type { SearchResultResponse } from '@trakt/api';
import { describe, expect, it } from 'vitest';
import { officialListIdQuery } from './officialListIdQuery.ts';

const SLUG = OfficialListSummaryResponseMock.ids.slug;

const PERSONAL_RESULTS = ListSearchResponseMock.filter(({ list }) =>
  list?.type !== 'official'
);

const OTHER_OFFICIAL_RESULT: SearchResultResponse = {
  type: 'list',
  score: 500,
  list: {
    ...OfficialListSummaryResponseMock,
    ids: { ...OfficialListSummaryResponseMock.ids, slug: `${SLUG}-2` },
  },
};

function readOfficialId(slug: string) {
  return runQuery({
    factory: () => createTestBedQuery(officialListIdQuery({ slug })),
    waitFor: (result) => result.isFetched,
  }).then((result) => result.data);
}

describe('officialListIdQuery', () => {
  it('should read the id of the official List with the slug', async () => {
    expect(await readOfficialId(SLUG)).toBe(OFFICIAL_LIST.id);
  });

  it("should search the Lists for the slug's words, fifty at most", async () => {
    const searches = recordSearches(LIST_SEARCH_URL, ListSearchResponseMock);

    const requests = await captureRequests(() => readOfficialId(SLUG), {
      pathIncludes: '/search/',
    });

    expect(requests).toEqual(['GET /search/list']);
    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      expect.objectContaining({ query: 'heretic collection', limit: '50' }),
    ]);
  });

  it.each([
    { name: 'no List', results: [] },
    { name: 'only a personal List with the slug', results: PERSONAL_RESULTS },
    {
      name: 'an official List with another slug',
      results: [OTHER_OFFICIAL_RESULT],
    },
  ])('should read null when the search finds $name', async ({ results }) => {
    recordSearches(LIST_SEARCH_URL, results);

    expect(await readOfficialId(SLUG)).toBeNull();
  });
});
