import {
  InvalidateAction,
  type InvalidateActionOptions,
} from '$lib/requests/models/InvalidateAction.ts';

export const WATCHLIST_INVALIDATIONS: ReadonlyArray<InvalidateActionOptions> = [
  InvalidateAction.Watchlisted('movie'),
  InvalidateAction.Watchlisted('show'),
  InvalidateAction.Watchlisted('season'),
  InvalidateAction.Watchlisted('episode'),
  InvalidateAction.MarkAsWatched('movie'),
  InvalidateAction.MarkAsWatched('show'),
  InvalidateAction.MarkAsWatched('episode'),
];
