import type { EyeState, EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { eyeStatesIn } from '$lib/features/filters/eyeStatesIn.ts';
import { ANY_VALUE } from '$lib/features/view-params/ANY_VALUE.ts';
import { useViewParam } from '$lib/features/view-params/stores/useViewParam.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';
import { HIDE_WATCHED } from '$lib/utils/url/HIDE_WATCHED.ts';
import { toPageSearch } from '$lib/utils/url/toPageSearch.ts';
import {
  type HideParam,
  toEyeStates,
  toWatchedSearch,
} from '$lib/utils/url/toWatchedSearch.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

type UseWatchedFilterParams = {
  hide?: HideParam;
  // The states whose Hide changes which rows a page holds.
  repaging?: ReadonlyArray<EyeState>;
};

export type EyeUpdate = (states: EyeStates) => EyeStates;

export function useWatchedFilter(
  { hide = HIDE_WATCHED, repaging = [] }: UseWatchedFilterParams = {},
): {
  states: Observable<EyeStates>;
  // The hidden ones among `repaging`; a fade leaves it unchanged, so a read keyed on it is not built again.
  hidden: Observable<EyeStates>;
  // Drops `page` in the same replace when `hidden` changes.
  set(update: EyeUpdate): Promise<void>;
} {
  // Any string, since a list of names would drop a comma list whole.
  // Every write keeps the history entry's state, so a list opened step by step stays open.
  const { values, set } = useViewParam(
    Object.fromEntries(
      Object.keys(toWatchedSearch({}, hide)).map((param) => [param, ANY_VALUE]),
    ),
    { keepsState: true },
  );

  const states = values.pipe(
    map((params) => toEyeStates(params, hide)),
    distinctUntilChanged(isShallowEqual),
  );
  const toHidden = (current: EyeStates) =>
    eyeStatesIn({ states: current, mode: 'hide', among: repaging });

  return {
    states,
    hidden: states.pipe(map(toHidden), distinctUntilChanged(isShallowEqual)),
    // Read from the values an earlier write leaves, so its states stay.
    set: (update) =>
      set((params) => {
        const current = toEyeStates(params, hide);
        const next = update(current);
        const write = toWatchedSearch(next, hide);

        return isShallowEqual(toHidden(current), toHidden(next))
          ? write
          : { ...write, ...toPageSearch(FIRST_PAGE) };
      }),
  };
}
