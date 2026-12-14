import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import { HIDE_WATCHED } from '$lib/utils/url/HIDE_WATCHED.ts';
import {
  type HideParam,
  toWatchedSearch,
} from '$lib/utils/url/toWatchedSearch.ts';
import { WATCHED } from '$lib/utils/url/WATCHED.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

export type WatchedFilter = 'fade' | 'hide';

export function useWatchedFilter(hide: HideParam = HIDE_WATCHED): {
  filter: Observable<WatchedFilter | null>;
  // A fade leaves it unchanged, so a read keyed on it is not built again.
  hides: Observable<boolean>;
  set(filter: WatchedFilter | null): Promise<void>;
} {
  const { values, set } = useViewParam({
    fade: { values: [WATCHED], fallback: null },
    [hide.param]: { values: [hide.value], fallback: null },
  });

  // Hiding wins over fading in a URL that asks for both.
  const filter = values.pipe(
    map((params): WatchedFilter | null => {
      if (params[hide.param] === hide.value) return 'hide';
      if (params.fade === WATCHED) return 'fade';
      return null;
    }),
    distinctUntilChanged(),
  );

  return {
    filter,
    hides: filter.pipe(
      map((current) => current === 'hide'),
      distinctUntilChanged(),
    ),
    set: (next) => set(toWatchedSearch(next, hide)),
  };
}
