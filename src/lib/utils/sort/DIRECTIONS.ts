import {
  type SortDirection,
  SortDirectionSchema,
} from '$lib/requests/models/SortDirection.ts';

export const DIRECTIONS: ReadonlyArray<SortDirection> =
  SortDirectionSchema.options;
