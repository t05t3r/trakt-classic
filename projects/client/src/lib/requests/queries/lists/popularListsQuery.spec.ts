import type { ApiListsType } from '$lib/requests/models/TitleListsType.ts';
import { time } from '$lib/utils/timing/time.ts';
import { PopularListsMappedMock } from '$mocks/data/lists/mapped/PopularListsMappedMock.ts';
import { POPULAR_LISTS_URL } from '$mocks/data/lists/POPULAR_LISTS_URL.ts';
import { PopularListsResponseMock } from '$mocks/data/lists/response/PopularListsResponseMock.ts';
import { describePageMapping } from '$test/beds/query/describePageMapping.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { popularListsQuery } from './popularListsQuery.ts';

const PARAMS = { type: 'personal', page: 2, limit: 5 } as const;

describe('popularListsQuery', () => {
  it.each<ApiListsType>(['all', 'official', 'personal'])(
    'should ask for the popular lists of type %s',
    async (type) => {
      const requests = await captureRequests(
        () => readFetchedEntries(popularListsQuery({ ...PARAMS, type })),
        { pathIncludes: '/lists/' },
      );

      expect(requests).toEqual([`GET /lists/popular/${type}`]);
    },
  );

  it('should ask for the given page at the given limit', async () => {
    const searches = recordSearches(POPULAR_LISTS_URL, []);

    await readFetchedEntries(popularListsQuery(PARAMS));

    expect(searches.map((search) => Object.fromEntries(search)))
      .toEqual([{ page: '2', limit: '5' }]);
  });

  describePageMapping({
    url: POPULAR_LISTS_URL,
    response: PopularListsResponseMock,
    mapped: PopularListsMappedMock,
    pageTwo: popularListsQuery(PARAMS),
  });

  it.each(
    [
      ['type', { type: 'official' }],
      ['page', { page: 1 }],
      ['limit', { limit: 36 }],
    ] as const,
  )('should cache a read of another %s apart', (_, params) => {
    expect(popularListsQuery({ ...PARAMS, ...params }).queryKey)
      .not.toEqual(popularListsQuery(PARAMS).queryKey);
  });

  it('should keep its data fresh for 30 minutes', () => {
    expect(popularListsQuery(PARAMS).staleTime).toBe(time.minutes(30));
  });
});
