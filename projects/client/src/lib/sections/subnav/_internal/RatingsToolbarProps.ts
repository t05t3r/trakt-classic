import type { RatingsParams } from '$lib/features/ratings/stores/useRatingsParams.ts';
import type { ToolbarHost } from '$lib/sections/subnav/ToolbarHost.ts';
import type { Dividers } from '$lib/stores/useDividers.ts';

export type RatingsToolbarProps = {
  // The screen's own instance, so the toolbar adds no second one.
  params: RatingsParams;
  // The screen's own instance too, which its grid reads.
  dividers: Dividers;
  // Undefined while it may still land, which holds the last count; null once the counts landed without one, or failed.
  itemCount?: number | null;
  host: ToolbarHost;
};
