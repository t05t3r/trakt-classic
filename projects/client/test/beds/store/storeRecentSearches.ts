import type { RecentSearch } from '$lib/features/search/stores/useRecentSearches.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';

// The searches a store made afterwards starts from, the newest first.
export function storeRecentSearches(searches: ReadonlyArray<RecentSearch>) {
  safeLocalStorage.setItem('trakt-recent-searches', JSON.stringify(searches));
}
