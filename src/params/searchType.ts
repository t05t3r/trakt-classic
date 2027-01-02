import {
  type SearchTypeSegment,
  SearchTypeSegmentSchema,
} from '$lib/requests/models/SearchType.ts';

// A type guard, so the route's type param is typed as a segment.
export function match(param: string): param is SearchTypeSegment {
  return SearchTypeSegmentSchema.safeParse(param).success;
}
