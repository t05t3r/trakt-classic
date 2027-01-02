import { page } from '$app/state';
import type { SearchType } from '$lib/requests/models/SearchType.ts';
import { fromRune } from '$lib/utils/store/fromRune.svelte.ts';
import { getOrCreateContext } from '$lib/utils/store/getOrCreateContext.ts';
import { BehaviorSubject } from 'rxjs';
import { toSearchPathType } from '../_internal/toSearchPathType.ts';

const USE_SEARCH_TYPE_CONTEXT_KEY = Symbol('use-search-type');

type UseSearchTypeInstance = ReturnType<typeof createUseSearchTypeInstance>;

function createUseSearchTypeInstance() {
  const type = new BehaviorSubject<SearchType>('media');

  // Every landing writes, the same path included: a new term or page takes back the page's type.
  fromRune(() => page.url).subscribe(({ pathname }) => {
    const landed = toSearchPathType(pathname);
    if (landed) type.next(landed);
  });

  return {
    type: type.asObservable(),
    setType: (next: SearchType) => type.next(next),
  };
}

// One instance per provider scope, so the header and the page share one type.
export function useSearchType(): UseSearchTypeInstance {
  return getOrCreateContext(
    USE_SEARCH_TYPE_CONTEXT_KEY,
    createUseSearchTypeInstance,
  );
}
