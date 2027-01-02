import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { isEmpty } from '$lib/utils/array/isEmpty.ts';

// `hidden` holds the hidden states alone, so any key is a Hide.
export function isHideOn(hidden: EyeStates): boolean {
  return !isEmpty(Object.keys(hidden));
}
