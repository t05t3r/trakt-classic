import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import type { JsonBodyType } from 'msw';
import { readFetchedEntries } from '$test/beds/query/readFetchedEntries.ts';
import { describe, expect, it } from 'vitest';

type DescribeCommentsQueryProps = {
  name: string;
  subject: string;
  query: () => InfiniteQuery<MediaComment>;
  url: string;
  response: JsonBodyType;
  mapped: ReadonlyArray<MediaComment>;
};

export function describeCommentsQuery({
  name,
  subject,
  query,
  url,
  response,
  mapped,
}: DescribeCommentsQueryProps) {
  const readComments = () => readFetchedEntries(query());

  describe(name, () => {
    it(`should query for comments on ${subject}`, async () => {
      expect(await readComments()).toEqual(mapped);
    });

    it('should send no marker with its request', async () => {
      const searches = recordSearches(url, response);

      await readComments();

      expect(searches.map((search) => search.has('marker'))).toEqual([false]);
    });
  });
}
