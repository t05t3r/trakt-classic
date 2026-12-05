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
  set(filter: WatchedFilter | null): Promise<void>;
} {
  const { values, set } = useViewParam({
    fade: { values: [WATCHED], fallback: null },
    [hide.param]: { values: [hide.value], fallback: null },
  });

  return {
    // Hiding wins over fading in a URL that asks for both.
    filter: values.pipe(
      map((params) => {
        if (params[hide.param] === hide.value) return 'hide';
        if (params.fade === WATCHED) return 'fade';
        return null;
      }),
      distinctUntilChanged(),
    ),
    set: (filter) => set(toWatchedSearch(filter, hide)),
  };
}
