import { isSearchTerm } from './isSearchTerm.ts';

// The trimmed term, or empty when it is too short to search.
export function toReadTerm(typed: string): string {
  return isSearchTerm(typed) ? typed.trim() : '';
}
