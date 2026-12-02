import type { ListReadParams } from '$test/beds/query/describeListReadQuery.ts';

export function toListReadArgs<T extends string>(
  { type, sortBy = 'rank', sortHow = 'asc', genres }: ListReadParams<T> = {},
) {
  return { type, sortBy, sortHow, filter: { genres } };
}
