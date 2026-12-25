import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import type { EyeUpdate } from '$lib/features/filters/stores/useWatchedFilter.ts';

export type WatchedFilterMenuProps = {
  states: EyeStates;
  onChange: (update: EyeUpdate) => void;
  // Adds the row of Self, for a page whose items can match it.
  hasSelf?: boolean;
  glyph?: 'outline' | 'filled';
};
