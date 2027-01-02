import { NOOP_FN } from '#lib/utils/NOOP_FN.ts';

export type ToggleState = {
  onToggle: () => void;
  pressed?: boolean;
  // The toggle's write runs: a spinner stands in for the glyph.
  busy?: boolean;
  // Ignores presses but keeps its look, as while the toggle's state loads.
  isInert?: boolean;
};

// The attributes of a button that toggles, its press a no-op while it is inert.
export function toToggleProps({
  onToggle,
  pressed = false,
  busy = false,
  isInert = false,
}: ToggleState) {
  return {
    type: 'button',
    'aria-pressed': pressed,
    'aria-busy': busy,
    'aria-disabled': isInert,
    onclick: isInert ? NOOP_FN : onToggle,
  } as const;
}
