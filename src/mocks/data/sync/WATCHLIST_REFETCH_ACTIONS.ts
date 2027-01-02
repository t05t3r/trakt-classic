import {
  InvalidateAction,
  type InvalidateActionOptions,
} from '$lib/requests/models/InvalidateAction.ts';

// Spelled out rather than read from the app's list, since the specs that read it pin that list.
export const WATCHLIST_REFETCH_ACTIONS: ReadonlyArray<InvalidateActionOptions> =
  [
    InvalidateAction.Watchlisted('movie'),
    InvalidateAction.Watchlisted('show'),
    InvalidateAction.Watchlisted('season'),
    InvalidateAction.Watchlisted('episode'),
    InvalidateAction.MarkAsWatched('movie'),
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('episode'),
  ];
