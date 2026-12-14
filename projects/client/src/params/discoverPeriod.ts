import {
  type DiscoverPeriod,
  DiscoverPeriodSchema,
} from '$lib/requests/models/DiscoverPeriod.ts';

// A type guard, so the route's period param is typed as a DiscoverPeriod.
export function match(param: string): param is DiscoverPeriod {
  return DiscoverPeriodSchema.safeParse(param).success;
}
