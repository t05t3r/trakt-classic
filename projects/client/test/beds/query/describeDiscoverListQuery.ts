import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import type { DiscoverListParams } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import {
  type DiscoverPeriod,
  type DiscoverPeriodParams,
  DiscoverPeriodSchema,
} from '$lib/requests/models/DiscoverPeriod.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { describeIgnoreWatched } from '$test/beds/query/describeIgnoreWatched.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import type { JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

type DiscoverQueryParams = DiscoverListParams & DiscoverPeriodParams;

type DescribeDiscoverListQueryProps<E> = {
  name: string;
  query: (params: DiscoverQueryParams) => InfiniteQuery<E>;
  url: string;
  response: JsonBodyType;
  mapped: ReadonlyArray<E>;
  trendingUserCount?: number;
  periodPath?: (period: DiscoverPeriod) => string;
};

export function describeDiscoverListQuery<E>(
  { name, query, url, response, mapped, trendingUserCount, periodPath }:
    DescribeDiscoverListQueryProps<E>,
) {
  const readPage = (params: Partial<DiscoverQueryParams>) =>
    readFetchedResult(() =>
      createTestBedInfiniteQuery(query({ period: 'weekly', ...params }))
    ).then((result) => result.data?.pages.at(0));

  describe(name, () => {
    it('should ask for page 2 of 38 items with their images', async () => {
      const searches = recordSearches(url, response);

      await readPage({ page: 2 });

      // Every GET also carries the query's invalidation `marker`.
      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({
          extended: 'full,images',
          limit: '38',
          page: '2',
        }),
      ]);
    });

    describeIgnoreWatched({
      url,
      response,
      read: (filter) => readPage({ filter }),
      keyOf: (filter) => query({ period: 'weekly', filter }).queryKey,
    });

    it('should map a page', async () => {
      servePaged({ url, body: response, page: 2, pageCount: 3, itemCount: 99 });

      const page = await readPage({ page: 2 });

      expect(page).toEqual({
        entries: mapped,
        page: { type: 'paginated', current: 2, total: 3, itemCount: 99 },
      });
    });

    if (trendingUserCount !== undefined) {
      it('should read the trending user count from its header', async () => {
        const page = await readPage({});

        expect(page?.page).toHaveProperty(
          'trendingUserCount',
          trendingUserCount,
        );
      });
    }

    if (periodPath === undefined) return;

    const PERIODS = DiscoverPeriodSchema.options;

    it.each(PERIODS)('should ask for %s in its path', async (period) => {
      const path = periodPath(period);

      const requests = await captureRequests(() => readPage({ period }), {
        pathIncludes: path,
      });

      expect(requests).toEqual([`GET ${path}`]);
    });

    it('should cache each period apart', () => {
      const keys = PERIODS.map((period) => query({ period }).queryKey);

      keys.forEach((key, index) =>
        keys.slice(index + 1).forEach((other) => expect(other).not.toEqual(key))
      );
    });
  });
}
