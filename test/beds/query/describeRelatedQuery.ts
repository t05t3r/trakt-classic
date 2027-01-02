import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { RELATED_LIMIT } from '$lib/requests/RELATED_LIMIT.ts';
import { time } from '$lib/utils/timing/time.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import type { JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

type DescribeRelatedQueryProps<T> = {
  name: string;
  subject: string;
  query: () => CreateQueryOptions<T, Error>;
  url: string;
  response: JsonBodyType;
  mapped: T;
};

export function describeRelatedQuery<T>({
  name,
  subject,
  query,
  url,
  response,
  mapped,
}: DescribeRelatedQueryProps<T>) {
  describe(name, () => {
    it(`should query related for ${subject}`, async () => {
      expect(await readFetchedData(query())).toEqual(mapped);
    });

    it('should ask for the first six with the full summary and images', async () => {
      const searches = recordSearches(url, response);

      await readFetchedData(query());

      // Every GET also carries the query's invalidation `marker`.
      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        expect.objectContaining({
          extended: 'full,images',
          limit: String(RELATED_LIMIT),
          page: '1',
        }),
      ]);
    });

    it('should keep its data fresh for 12 hours', () => {
      expect(query().staleTime).toBe(time.hours(12));
    });
  });
}
