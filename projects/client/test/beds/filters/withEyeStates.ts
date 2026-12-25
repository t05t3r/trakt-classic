import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import type { EyeUpdate } from '$lib/features/filters/stores/useWatchedFilter.ts';

// The change a press in the eye's menu sends; undefined turns a state off.
export function withEyeStates(changes: EyeStates): EyeUpdate {
  return (current) =>
    Object.fromEntries(
      Object.entries({ ...current, ...changes })
        .filter(([, mode]) => mode !== undefined),
    );
}
