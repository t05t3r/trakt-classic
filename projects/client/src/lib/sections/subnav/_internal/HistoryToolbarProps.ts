import type { HistoryParams } from '$lib/features/history/stores/useHistoryParams.ts';
import type { HistoryStats } from '$lib/features/history/stores/useHistoryStats.ts';
import type { ToolbarHost } from '$lib/sections/subnav/ToolbarHost.ts';
import type { Dividers } from '$lib/stores/useDividers.ts';

export type HistoryToolbarProps = {
  // The screen's own instance, so the toolbar adds no second one.
  params: HistoryParams;
  // The screen's own instance too, which its grid reads.
  dividers: Dividers;
  // The read's count: undefined while it may still land, null once the counts landed without one, or failed.
  itemCount: number | null | undefined;
  // The account's: undefined while they load, null where they show no figure.
  totals: HistoryStats | null | undefined;
  host: ToolbarHost;
};
