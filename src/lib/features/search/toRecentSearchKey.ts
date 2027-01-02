import type { RecentSearch } from './stores/useRecentSearches.ts';

// Two searches are the same when they match whatever their letter case or outer spaces.
export function toRecentSearchKey({ term, type }: RecentSearch): string {
  return `${type}:${term.trim().toLowerCase()}`;
}
