import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import type { JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

export type DescribeExtendedQueryProps<T> = {
  name: string;
  subject: string;
  query: () => CreateQueryOptions<T, Error>;
  extended: string;
  url: string;
  response: JsonBodyType;
  mapped: T;
};

export function describeExtendedQuery<T>({
  name,
  subject,
  query,
  extended,
  url,
  response,
  mapped,
}: DescribeExtendedQueryProps<T>) {
  describe(name, () => {
    it(`should query ${subject}`, async () => {
      expect(await readFetchedData(query())).toEqual(mapped);
    });

    it(`should ask once, for extended=${extended}`, async () => {
      const searches = recordSearches(url, response);

      await readFetchedData(query());

      expect(searches.map((search) => search.get('extended'))).toEqual([
        extended,
      ]);
    });
  });
}
