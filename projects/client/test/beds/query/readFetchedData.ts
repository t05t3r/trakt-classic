import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { readFetchedResult } from '$test/beds/query/readFetchedResult.ts';

export function readFetchedData<T, E extends Error = Error>(
  query: CreateQueryOptions<T, E>,
) {
  return readFetchedResult(() => createTestBedQuery(query)).then(
    ({ data }) => data,
  );
}
