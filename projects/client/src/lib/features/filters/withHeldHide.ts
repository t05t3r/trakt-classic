import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { eyeStatesIn } from '$lib/features/filters/eyeStatesIn.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import { distinctUntilChanged, map, type Observable } from 'rxjs';

type WithHeldHideParams = {
  states: Observable<EyeStates>;
  // The hidden states that came with the read's own values.
  hidden: EyeStates;
};

// A live Hide would shorten this read's pages, and its clamp would write over the new values' page.
export function withHeldHide(
  { states, hidden }: WithHeldHideParams,
): Observable<EyeStates> {
  return states.pipe(
    map((current) => ({
      ...eyeStatesIn({ states: current, mode: 'fade' }),
      ...hidden,
    })),
    distinctUntilChanged(isShallowEqual),
  );
}
