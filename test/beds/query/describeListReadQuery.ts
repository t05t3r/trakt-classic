import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import type { SortBy } from '$lib/models/SortBy.ts';
import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import type { SortDirection } from '$lib/requests/models/SortDirection.ts';
import { LIST_PAGE_SIZE } from '$lib/utils/LIST_PAGE_SIZE.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import type { JsonBodyType } from 'msw';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { describe, expect, it } from 'vitest';

export type ListReadParams<T extends string> = {
  type?: T;
  sortBy?: SortBy;
  sortHow?: SortDirection;
  limit?: number;
  genres?: string;
};

type DescribeListReadQueryProps<T extends string, E> = {
  name: string;
  list: string;
  segments: ReadonlyArray<T>;
  query: (params: ListReadParams<T>) => InfiniteQuery<E>;
  url: string;
  response: JsonBodyType;
};

export function describeListReadQuery<T extends string, E>({
  name,
  list,
  segments,
  query,
  url,
  response,
}: DescribeListReadQueryProps<T, E>) {
  const readList = (params: ListReadParams<T> = {}) =>
    readFetchedEntries(query(params));

  const prefix = new URL(url).pathname.replace(/\/:type\/.*$/, '');

  const requestList = (params: ListReadParams<T>) =>
    captureRequests(() => readList(params), { pathIncludes: `${prefix}/` });

  describe(name, () => {
    it.each(segments)(
      `should ask for the %s of the ${list}`,
      async (type) => {
        expect(await requestList({ type })).toEqual([
          `GET ${prefix}/${type}/rank/asc`,
        ]);
      },
    );

    it.each(LIST_SORT.sorts)(
      `should ask for the ${list} by $by $how`,
      async ({ by, how }) => {
        expect(await requestList({ sortBy: by, sortHow: how })).toEqual([
          `GET ${prefix}/all/${by}/${how}`,
        ]);
      },
    );

    it('should ask for 120 items with their images', async () => {
      const searches = recordSearches(url, response);

      await readList();

      // Every GET also carries the query's invalidation `marker`.
      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({
          extended: 'full,images,colors',
          limit: String(LIST_PAGE_SIZE),
          page: '1',
        }),
      ]);
    });

    it('should ask for the limit it is given', async () => {
      const searches = recordSearches(url, response);

      await readList({ limit: MAX_PAGE_LIMIT });

      expect(searches.map((search) => search.get('limit'))).toEqual(['250']);
    });

    it('should cache a read at another limit apart', () => {
      expect(query({ limit: MAX_PAGE_LIMIT }).queryKey)
        .not.toEqual(query({}).queryKey);
    });

    it('should send the genre filter', async () => {
      const searches = recordSearches(url, response);

      await readList({ genres: 'drama' });

      expect(searches.map((search) => search.get('genres'))).toEqual([
        'drama',
      ]);
    });
  });
}
