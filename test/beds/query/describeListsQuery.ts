import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import type { MediaListsParams } from '$lib/requests/_internal/defineMediaListsQuery.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import type { Paginatable } from '$lib/requests/models/Paginatable.ts';
import { time } from '$lib/utils/timing/time.ts';
import { OfficialListsMappedMock } from '$mocks/data/lists/mapped/OfficialListsMappedMock.ts';
import { OfficialListsResponseMock } from '$mocks/data/lists/response/OfficialListsResponseMock.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { pagedResponse } from '$test/beds/request/pagedResponse.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import type { JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

type ListsQueryParams = Pick<
  MediaListsParams,
  'type' | 'sort' | 'page' | 'limit'
>;

type DescribeListsQueryProps = {
  name: string;
  subject: string;
  query: (
    params: ListsQueryParams,
  ) => CreateQueryOptions<Paginatable<MediaListSummary>, Error>;
  personal: {
    url: string;
    response: JsonBodyType;
    mapped: ReadonlyArray<MediaListSummary>;
  };
  officialUrl: string;
};

export function describeListsQuery({
  name,
  subject,
  query,
  personal,
  officialUrl,
}: DescribeListsQueryProps) {
  const readLists = (params: ListsQueryParams) =>
    readFetchedData(query(params));
  // The personal URL ends in its type and sort, which another read swaps.
  const listsUrl = (type: string, sort: string) =>
    new URL(`../${type}/${sort}`, personal.url).href;
  const searchesOf = (searches: ReadonlyArray<URLSearchParams>) =>
    searches.map((search) => Object.fromEntries(search));

  describe(name, () => {
    it(`should query for the popular personal lists that contain ${subject}`, async () => {
      expect((await readLists({ type: 'personal' }))?.entries)
        .toEqual(personal.mapped);
    });

    it(`should query for the official lists that contain ${subject}`, async () => {
      expect((await readLists({ type: 'official' }))?.entries)
        .toEqual(OfficialListsMappedMock);
    });

    it('should ask for the first three personal lists with their images', async () => {
      const searches = recordSearches(personal.url, personal.response);

      await readLists({ type: 'personal' });

      // Every GET also carries the query's invalidation `marker`.
      expect(searchesOf(searches)).toEqual([
        expect.objectContaining({ extended: 'images', limit: '3', page: '1' }),
      ]);
    });

    it('should ask for the first 100 official lists with their images', async () => {
      const searches = recordSearches(officialUrl, OfficialListsResponseMock);

      await readLists({ type: 'official' });

      expect(searchesOf(searches)).toEqual([
        expect.objectContaining({
          extended: 'images',
          limit: '100',
          page: '1',
        }),
      ]);
    });

    it('should ask for every type of list in the given sort', async () => {
      const searches = recordSearches(
        listsUrl('all', 'likes'),
        personal.response,
      );

      const lists = await readLists({ type: 'all', sort: 'likes' });

      expect(searches).toHaveLength(1);
      expect(lists?.entries).toEqual(personal.mapped);
    });

    it('should ask for the given page at the given limit', async () => {
      const searches = recordSearches(personal.url, personal.response);

      await readLists({ type: 'personal', page: 2, limit: 30 });

      expect(searchesOf(searches)).toEqual([
        expect.objectContaining({ extended: 'images', limit: '30', page: '2' }),
      ]);
    });

    it("should read the type's count from the page headers", async () => {
      recordSearches(
        personal.url,
        () => pagedResponse({ body: personal.response, itemCount: 912 }),
      );

      const lists = await readLists({ type: 'personal' });

      expect(lists?.page).toEqual({
        type: 'paginated',
        current: 1,
        total: 1,
        itemCount: 912,
      });
    });

    it.each<ListsQueryParams>([
      { type: 'personal', sort: 'likes' },
      { type: 'personal', page: 2 },
      { type: 'personal', limit: 30 },
    ])('should cache a read of %o apart from one at the defaults', (params) => {
      expect(query(params).queryKey)
        .not.toEqual(query({ type: 'personal' }).queryKey);
    });

    it('should share one cache entry with a read at the defaults', () => {
      expect(query({ type: 'personal' }).queryKey).toEqual(
        query({ type: 'personal', sort: 'popular', page: 1, limit: 3 })
          .queryKey,
      );
    });

    it('should keep its data fresh for 30 minutes', () => {
      expect(query({ type: 'personal' }).staleTime).toBe(time.minutes(30));
    });

    it('should refetch when an item is listed', async () => {
      const invalidate = await observeInvalidation(() =>
        useQuery(query({ type: 'personal' }))
      );

      const requests = await invalidate(InvalidateAction.Listed);

      expect(requests).toEqual([toRequestLabel('GET', personal.url)]);
    });

    it('should not refetch when a list is liked', async () => {
      const invalidate = await observeInvalidation(() =>
        useQuery(query({ type: 'personal' }))
      );

      const requests = await invalidate(InvalidateAction.List.Like);

      expect(requests).toEqual([]);
    });
  });
}
