import type { Dependency } from '$lib/features/query/models/Dependency.ts';
import type { DiscoverListParams } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import type { DiscoverPeriodParams } from '$lib/requests/models/DiscoverPeriod.ts';

// Its annotated parameter is what gives a period list's query its params type.
export function getDiscoverPeriodDependencies(
  { period }: DiscoverListParams & DiscoverPeriodParams,
): Dependency[] {
  return [period];
}
