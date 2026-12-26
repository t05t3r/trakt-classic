import type { Hint } from '../Hint.ts';

export type HintTooltipProps = {
  element: HTMLElement;
  hint: Hint;
  // Opened by a tap, it takes the next one on it, which would else press what is under it.
  isTapped: boolean;
  // A close bits-ui asks for: a scroll, Escape, or the pointer leaving both.
  ondismiss: () => void;
};
