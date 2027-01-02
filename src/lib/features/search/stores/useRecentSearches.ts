import { SearchTypeSchema } from '$lib/requests/models/SearchType.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import { parseJsonWith } from '$lib/utils/json/parseJsonWith.ts';
import { safeLocalStorage } from '$lib/utils/storage/safeLocalStorage.ts';
import { getOrCreateContext } from '$lib/utils/store/getOrCreateContext.ts';
import { BehaviorSubject } from 'rxjs';
import { z } from 'zod';
import { toRecentSearchKey } from '../toRecentSearchKey.ts';

const USE_RECENT_SEARCHES_CONTEXT_KEY = Symbol('use-recent-searches');
const RECENT_SEARCHES_STORAGE_KEY = 'trakt-recent-searches';
const RECENT_SEARCHES_LIMIT = 5;

const RecentSearchSchema = z.object({
  term: z.string(),
  type: SearchTypeSchema,
});

export type RecentSearch = z.infer<typeof RecentSearchSchema>;

type UseRecentSearchesInstance = ReturnType<
  typeof createUseRecentSearchesInstance
>;

const readStoredSearches = (): ReadonlyArray<RecentSearch> =>
  parseJsonWith(
    safeLocalStorage.getItem(RECENT_SEARCHES_STORAGE_KEY),
    RecentSearchSchema.array(),
  ) ?? [];

function createUseRecentSearchesInstance() {
  const recent = new BehaviorSubject(readStoredSearches());

  const store = (searches: ReadonlyArray<RecentSearch>) => {
    safeLocalStorage.setItem(
      RECENT_SEARCHES_STORAGE_KEY,
      JSON.stringify(searches),
    );
    recent.next(searches);
  };

  // Each write starts from the stored value, so a term another tab stored survives it.
  return {
    recent: recent.asObservable(),
    add: (search: RecentSearch) => {
      const term = search.term.trim();
      if (!term) return;

      store(
        dedupe(
          toRecentSearchKey,
          [{ term, type: search.type }],
          readStoredSearches(),
        ).slice(0, RECENT_SEARCHES_LIMIT),
      );
    },
    remove: (search: RecentSearch) =>
      store(
        readStoredSearches()
          .filter((other) =>
            toRecentSearchKey(other) !== toRecentSearchKey(search)
          ),
      ),
  };
}

// One instance per provider scope, so every caller below it sees each write.
export function useRecentSearches(): UseRecentSearchesInstance {
  return getOrCreateContext(
    USE_RECENT_SEARCHES_CONTEXT_KEY,
    createUseRecentSearchesInstance,
  );
}
