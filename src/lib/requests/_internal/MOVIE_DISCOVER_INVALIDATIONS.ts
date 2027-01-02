import {
  InvalidateAction,
  type InvalidateActionOptions,
} from '$lib/requests/models/InvalidateAction.ts';

export const MOVIE_DISCOVER_INVALIDATIONS: ReadonlyArray<
  InvalidateActionOptions
> = [
  InvalidateAction.Watchlisted('movie'),
  InvalidateAction.MarkAsWatched('movie'),
];
