import { queryBridge } from '$lib/features/query/_internal/queryBridge.ts';
import { useQueryClient } from '$lib/features/query/_internal/queryClientContext.ts';
import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';

export function createTestBedQuery<TOutput, TError extends Error = Error>(
  options: CreateQueryOptions<TOutput, TError>,
) {
  const client = useQueryClient();
  return queryBridge(() => options, client);
}
