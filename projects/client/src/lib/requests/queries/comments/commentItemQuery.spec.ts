import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { REPLIED_COMMENT_ID } from '$mocks/data/comments/REPLIED_COMMENT_ID.ts';
import { REPLIED_COMMENT_URL } from '$mocks/data/comments/REPLIED_COMMENT_URL.ts';
import { ForeignListSummaryResponseMock } from '$mocks/data/lists/response/ForeignListSummaryResponseMock.ts';
import { WatchlistPreviewResponseMock } from '$mocks/data/sync/response/WatchlistPreviewResponseMock.ts';
import { WATCHLIST_MOVIE_ROW } from '$mocks/data/sync/WATCHLIST_MOVIE_ROW.ts';
import { WATCHLIST_SHOW_ROW } from '$mocks/data/sync/WATCHLIST_SHOW_ROW.ts';
import { itemOfType } from '$test/beds/dashboard/itemOfType.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { commentItemQuery } from './commentItemQuery.ts';

const ITEM_URL = `${REPLIED_COMMENT_URL}/item`;

const itemQuery = () => commentItemQuery({ id: REPLIED_COMMENT_ID });
const rowOfType = (type: 'season' | 'episode') =>
  assertDefined(WatchlistPreviewResponseMock.find((row) => row.type === type));

describe('commentItemQuery', () => {
  it.each(
    [
      { type: 'movie', row: WATCHLIST_MOVIE_ROW },
      { type: 'show', row: WATCHLIST_SHOW_ROW },
      { type: 'season', row: rowOfType('season') },
      { type: 'episode', row: rowOfType('episode') },
    ] as const,
  )('should read the $type a comment is on', async ({ type, row }) => {
    recordSearches(ITEM_URL, row);

    expect(await readFetchedData(itemQuery())).toEqual({
      type,
      entry: itemOfType(type).entry,
    });
  });

  it('should ask for the images, with no marker', async () => {
    const searches = recordSearches(ITEM_URL, WATCHLIST_MOVIE_ROW);

    await readFetchedData(itemQuery());

    expect(searches.map((search) => Object.fromEntries(search))).toEqual([
      { extended: 'images' },
    ]);
  });

  it('should cache the titles of two comments apart', () => {
    expect(commentItemQuery({ id: 1 }).queryKey)
      .not.toEqual(commentItemQuery({ id: 2 }).queryKey);
  });

  it("should read a List's comment as on no title", async () => {
    recordSearches(ITEM_URL, {
      type: 'list',
      list: ForeignListSummaryResponseMock,
    });

    const { data, isSuccess } = await readFetchedResult(() =>
      createTestBedQuery(itemQuery())
    );

    expect({ data, isSuccess }).toEqual({ data: null, isSuccess: true });
  });
});
