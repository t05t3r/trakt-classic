import type { SortDirection } from '$lib/requests/models/SortDirection.ts';

export type SortDirectionButtonProps = {
  // The order on screen, which the glyph draws.
  direction: SortDirection;
  // Off the sort's own default direction, so the glyph lights.
  isReversed: boolean;
  // Without another direction to flip to, the button is blocked and says so.
  isOneWay: boolean;
  onReverse: () => void;
};
