import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import type { SearchQueryParams } from '$lib/requests/_internal/defineSearchQuery.ts';
import { time } from '$lib/utils/timing/time.ts';
import { SEARCH_URL } from '$mocks/data/search/SEARCH_URL.ts';
import { describePageMapping } from '$test/beds/query/describePageMapping.ts';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import type { SearchResultResponse } from '@trakt/api';
import { describe, expect, it } from 'vitest';

const PAGE_TWO: SearchQueryParams = { query: 'heretic', page: 2, limit: 36 };

type DescribeSearchQueryProps<E> = {
  name: string;
  query: (params: SearchQueryParams) => InfiniteQuery<E>;
  path: string;
  response: ReadonlyArray<SearchResultResponse>;
  mapped: ReadonlyArray<E>;
};

export function describeSearchQuery<E>(
  { name, query, path, response, mapped }: DescribeSearchQueryProps<E>,
) {
  describe(name, () => {
    it('should search for the term, a page of full items with images', async () => {
      const searches = recordSearches(SEARCH_URL, []);

      const requests = await captureRequests(
        () => readFetchedEntries(query(PAGE_TWO)),
        { pathIncludes: '/search/' },
      );

      expect(requests).toEqual([`GET ${path}`]);
      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        { query: 'heretic', extended: 'full,images', page: '2', limit: '36' },
      ]);
    });

    describePageMapping({
      url: SEARCH_URL,
      response: [...response],
      mapped,
      pageTwo: query(PAGE_TWO),
    });

    it('should skip a hit whose item is null', async () => {
      const nullHits = response.map((hit) => ({ ...hit, [hit.type]: null }));
      servePaged({ url: SEARCH_URL, body: [...nullHits, ...response] });

      expect(await readFetchedEntries(query(PAGE_TWO))).toEqual(mapped);
    });

    it('should keep its data fresh for 30 minutes', () => {
      expect(query(PAGE_TWO).staleTime).toBe(time.minutes(30));
    });
  });
}
