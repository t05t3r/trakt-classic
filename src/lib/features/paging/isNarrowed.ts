import type { EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import { isHideOn } from '#lib/features/filters/isHideOn.ts';

type IsNarrowedParams = {
  // Empty for none.
  term: string;
  hidden: EyeStates;
};

// A type or a genre narrows the API's own answer; a term or a Hide narrows only a loaded one.
export function isNarrowed({ term, hidden }: IsNarrowedParams): boolean {
  return term !== '' || isHideOn(hidden);
}
