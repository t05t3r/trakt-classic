import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { ANY_VALUE } from '$lib/features/view-params/ANY_VALUE.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import { HIDE_WATCHED } from '$lib/utils/url/HIDE_WATCHED.ts';
import {
  type HideParam,
  toEyeStates,
  toWatchedSearch,
} from '$lib/utils/url/toWatchedSearch.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

export type WatchedFilter = 'fade' | 'hide';

// `filter`, `hides` and `set` cover Watched alone; `states` holds every state.
export function useWatchedFilter(hide: HideParam = HIDE_WATCHED): {
  states: Observable<EyeStates>;
  filter: Observable<WatchedFilter | null>;
  // A fade leaves it unchanged, so a read keyed on it is not built again.
  hides: Observable<boolean>;
  set(filter: WatchedFilter | null): Promise<void>;
} {
  // Any string, since a list of names would drop a comma list whole.
  const { values, set } = useViewParam(
    Object.fromEntries(
      Object.keys(toWatchedSearch({}, hide)).map((param) => [param, ANY_VALUE]),
    ),
  );

  const states = values.pipe(
    map((params) => toEyeStates(params, hide)),
    distinctUntilChanged(isShallowEqual),
  );
  const filter = states.pipe(
    map(({ watched }) => watched ?? null),
    distinctUntilChanged(),
  );

  return {
    states,
    filter,
    hides: filter.pipe(
      map((current) => current === 'hide'),
      distinctUntilChanged(),
    ),
    // Read from the values an earlier write leaves, so its states stay.
    set: (next) =>
      set((params) =>
        toWatchedSearch(
          { ...toEyeStates(params, hide), watched: next ?? undefined },
          hide,
        )
      ),
  };
}
