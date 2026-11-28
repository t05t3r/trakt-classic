import type { HistoryParams } from '$lib/features/history/stores/useHistoryParams.ts';
import type { ToolbarHost } from '$lib/sections/subnav/ToolbarHost.ts';
import type { Dividers } from '$lib/stores/useDividers.ts';

export type HistoryToolbarProps = {
  // The screen's own instance, so the toolbar adds no second one.
  params: HistoryParams;
  // The screen's own instance too, which its grid reads.
  dividers: Dividers;
  // Blank while it is undefined.
  itemCount?: number;
  // Left out while it is undefined: hidden, loading or failed.
  plays?: number;
  // Shown with no figure, as a blank item count is, while the cards are held.
  isPlaysBlank: boolean;
  host: ToolbarHost;
};
