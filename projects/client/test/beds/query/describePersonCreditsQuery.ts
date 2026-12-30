import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import type { PersonCredits } from '$lib/requests/models/PersonCredits.ts';
import { time } from '$lib/utils/timing/time.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import type { JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

type DescribePersonCreditsQueryProps = {
  name: string;
  subject: string;
  query: () => CreateQueryOptions<PersonCredits, Error>;
  url: string;
  response: JsonBodyType;
  mapped: PersonCredits;
};

export function describePersonCreditsQuery({
  name,
  subject,
  query,
  url,
  response,
  mapped,
}: DescribePersonCreditsQueryProps) {
  describe(name, () => {
    it(`should query ${subject}`, async () => {
      expect(await readFetchedData(query())).toEqual(mapped);
    });

    it('should ask for the full titles, without images', async () => {
      const searches = recordSearches(url, response);

      await readFetchedData(query());

      expect(searches.map((search) => search.get('extended'))).toEqual([
        'full',
      ]);
    });

    it('should keep its data fresh for 12 hours', () => {
      expect(query().staleTime).toBe(time.hours(12));
    });
  });
}
