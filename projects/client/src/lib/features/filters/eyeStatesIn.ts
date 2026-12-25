import {
  EYE_STATES,
  type EyeMode,
  type EyeState,
  type EyeStates,
} from '$lib/features/filters/EYE_STATES.ts';

type EyeStatesInParams = {
  states: EyeStates;
  mode: EyeMode;
  among?: ReadonlyArray<EyeState>;
};

// In the menu's order, so two equal sets give one key.
export function eyeStatesIn(
  { states, mode, among = EYE_STATES }: EyeStatesInParams,
): EyeStates {
  return Object.fromEntries(
    EYE_STATES
      .filter((state) => states[state] === mode && among.includes(state))
      .map((state) => [state, mode]),
  );
}
