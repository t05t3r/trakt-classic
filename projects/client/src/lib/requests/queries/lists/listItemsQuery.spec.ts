import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import type { ListRef } from '$lib/requests/models/ListRef.ts';
import { FOREIGN_LIST_CASE } from '$mocks/data/lists/FOREIGN_LIST_CASE.ts';
import { OFFICIAL_LIST_CASE } from '$mocks/data/lists/OFFICIAL_LIST_CASE.ts';
import { WATCHLIST_SEGMENTS } from '$mocks/data/users/WATCHLIST_SEGMENTS.ts';
import { describeListCacheEntries } from '$test/beds/query/describeListCacheEntries.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import {
  describeListReadQuery,
  type ListReadParams,
} from '$test/beds/query/describeListReadQuery.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { toListReadArgs } from '$test/beds/query/toListReadArgs.ts';
import { describe, expect, it } from 'vitest';
import { listItemsQuery, type ListItemsType } from './listItemsQuery.ts';

const KINDS = [FOREIGN_LIST_CASE, OFFICIAL_LIST_CASE] as const;

function items(list: ListRef) {
  return (params?: ListReadParams<ListItemsType>) =>
    listItemsQuery({ list, ...toListReadArgs(params) });
}

function readFirstPage(list: ListRef) {
  return runQuery({
    factory: () => createTestBedInfiniteQuery(items(list)()),
    waitFor: ({ isFetched }) => isFetched,
  }).then((result) => result.data?.pages);
}

function observeItems(list: ListRef) {
  return observeInvalidation(() => createTestBedInfiniteQuery(items(list)()));
}

describeListCacheEntries({
  name: 'listItemsQuery: cache entries',
  query: (list) => items(list)(),
});

KINDS.forEach(({ name, list, itemsRead: { url, response } }) =>
  describeListReadQuery({
    name: `listItemsQuery: ${name}`,
    list: 'list',
    segments: WATCHLIST_SEGMENTS,
    query: items(list),
    url,
    response,
  })
);

describe('listItemsQuery', () => {
  describe.each(KINDS)('$name', ({ list, itemsRead: { entries, page } }) => {
    it('should map the rows of the first page of 120', async () => {
      expect(await readFirstPage(list)).toEqual([{ entries, page }]);
    });
  });

  it('should refetch a personal list when an item is listed', async () => {
    const invalidate = await observeItems(FOREIGN_LIST_CASE.list);

    expect(await invalidate(InvalidateAction.Listed)).toEqual([
      `GET ${FOREIGN_LIST_CASE.itemsRead.path}/all/rank/asc`,
    ]);
  });

  it('should not refetch an official list when an item is listed', async () => {
    const invalidate = await observeItems(OFFICIAL_LIST_CASE.list);

    expect(await invalidate(InvalidateAction.Listed)).toEqual([]);
  });
});
