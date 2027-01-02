import type { InfiniteQuery } from '#lib/features/query/models/InfiniteQuery.ts';
import { createTestBedInfiniteQuery } from '#test/beds/query/createTestBedInfiniteQuery.ts';
import { readFetchedResult } from '#test/beds/query/readFetchedResult.ts';
import { servePaged } from '#test/beds/request/servePaged.ts';
import type { JsonBodyType } from 'msw';
import { describe, expect, it } from 'vitest';

type DescribePageMappingProps<E> = {
  url: string;
  response: JsonBodyType;
  mapped: ReadonlyArray<E>;
  pageTwo: InfiniteQuery<E>;
};

export function describePageMapping<E>({
  url,
  response,
  mapped,
  pageTwo,
}: DescribePageMappingProps<E>) {
  describe('page mapping', () => {
    it('should map a page', async () => {
      servePaged({ url, body: response, page: 2, pageCount: 3, itemCount: 99 });

      const { data } = await readFetchedResult(() => createTestBedInfiniteQuery(pageTwo));

      expect(data?.pages).toEqual([
        {
          entries: mapped,
          page: { type: 'paginated', current: 2, total: 3, itemCount: 99 },
        },
      ]);
    });
  });
}
