import {
  InvalidateAction,
  type InvalidateActionOptions,
} from '$lib/requests/models/InvalidateAction.ts';

export const SHOW_DISCOVER_INVALIDATIONS: ReadonlyArray<
  InvalidateActionOptions
> = [
  InvalidateAction.MarkAsWatched('show'),
  InvalidateAction.Watchlisted('show'),
  InvalidateAction.MarkAsWatched('episode'),
];
