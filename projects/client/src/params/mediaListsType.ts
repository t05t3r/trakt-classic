import {
  type TitleListsSegment,
  TitleListsSegmentSchema,
} from '$lib/requests/models/TitleListsType.ts';

// A type guard, so the route's type param is typed as a segment.
export function match(param: string): param is TitleListsSegment {
  return TitleListsSegmentSchema.safeParse(param).success;
}
