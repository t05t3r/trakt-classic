import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { getDiscoverPeriodDependencies } from '$lib/requests/_internal/getDiscoverPeriodDependencies.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { SHOW_DISCOVER_INVALIDATIONS } from '$lib/requests/_internal/SHOW_DISCOVER_INVALIDATIONS.ts';
import { TrendingShowSchema } from '$lib/requests/queries/shows/showTrendingQuery.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { ShowWatchedResponse } from '@trakt/api';
import { z } from 'zod';

export const WatchedShowSchema = TrendingShowSchema.extend({
  plays: z.number(),
});
export type WatchedShow = z.infer<typeof WatchedShowSchema>;

function mapToWatchedShow({
  watcher_count,
  play_count,
  show,
}: ShowWatchedResponse): WatchedShow {
  return {
    watchers: watcher_count,
    plays: play_count,
    ...mapToShowEntry(show),
  };
}

export const showWatchedQuery = defineDiscoverListQuery({
  key: 'showWatched',
  invalidations: SHOW_DISCOVER_INVALIDATIONS,
  ttl: time.hours(3),
  dependencies: getDiscoverPeriodDependencies,
  route: ({ client, params: { period }, query }) =>
    client.shows.watched({ params: { period }, query }),
  mapEntry: mapToWatchedShow,
  entrySchema: WatchedShowSchema,
});
