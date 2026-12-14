import type { InfiniteQuery } from '$lib/features/query/models/InfiniteQuery.ts';
import { createTestBedInfiniteQuery } from '$test/beds/query/createTestBedInfiniteQuery.ts';
import { mapToEntries } from '$test/beds/query/mapToEntries.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';

export function readFetchedEntries<E>(query: InfiniteQuery<E>) {
  return readFetchedResult(() => createTestBedInfiniteQuery(query)).then(
    mapToEntries,
  );
}
