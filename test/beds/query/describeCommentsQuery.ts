import type { InfiniteQuery } from '#lib/features/query/models/InfiniteQuery.ts';
import type { CommentsPage } from '#lib/requests/models/CommentsPage.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import type { JsonBodyType } from 'msw';
import { readFetchedEntries } from '#test/beds/query/readFetchedEntries.ts';
import { describe, expect, it } from 'vitest';

type DescribeCommentsQueryProps = {
  name: string;
  subject: string;
  query: () => InfiniteQuery<MediaComment, CommentsPage>;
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

    it('should ask for ten comments with their images and reactions, with no marker', async () => {
      const searches = recordSearches(url, response);

      await readComments();

      expect(searches.map((search) => Object.fromEntries(search))).toEqual([
        { extended: 'images,reactions', page: '1', limit: '10' },
      ]);
    });
  });
}
