import type { InfiniteQuery } from '#lib/features/query/models/InfiniteQuery.ts';
import type { Paginatable } from '#lib/requests/models/Paginatable.ts';
import { createTestBedInfiniteQuery } from '#test/beds/query/createTestBedInfiniteQuery.ts';
import { mapToEntries } from '#test/beds/query/mapToEntries.ts';
import { readFetchedResult } from '#test/beds/query/readFetchedResult.ts';

export function readFetchedEntries<TPage extends Paginatable<unknown>>(
  query: InfiniteQuery<unknown, TPage>,
) {
  return readFetchedResult(() => createTestBedInfiniteQuery(query)).then(
    mapToEntries<TPage['entries'][number]>,
  );
}
