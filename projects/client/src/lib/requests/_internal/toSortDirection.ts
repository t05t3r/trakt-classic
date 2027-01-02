import {
  type SortDirection,
  SortDirectionSchema,
} from '../models/SortDirection.ts';
import { parsedOr } from './parsedOr.ts';

// A direction the API leaves out, or sends in a form we do not know, reads as ascending.
export function toSortDirection(value: unknown): SortDirection {
  return parsedOr({ schema: SortDirectionSchema, value, fallback: 'asc' });
}
