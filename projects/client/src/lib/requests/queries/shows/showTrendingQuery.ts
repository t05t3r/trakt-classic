import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { SHOW_DISCOVER_INVALIDATIONS } from '$lib/requests/_internal/SHOW_DISCOVER_INVALIDATIONS.ts';
import { ShowEntrySchema } from '$lib/requests/models/ShowEntry.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { ShowTrendingResponse } from '@trakt/api';
import { z } from 'zod';

export const TrendingShowSchema = ShowEntrySchema.extend({
  watchers: z.number(),
});
export type TrendingShow = z.infer<typeof TrendingShowSchema>;

function mapToTrendingShow({
  watchers,
  show,
}: ShowTrendingResponse): TrendingShow {
  return {
    watchers,
    ...mapToShowEntry(show),
  };
}

export const showTrendingQuery = defineDiscoverListQuery({
  key: 'showTrending',
  invalidations: SHOW_DISCOVER_INVALIDATIONS,
  ttl: time.hours(1),
  route: ({ client, query }) => client.shows.trending({ query }),
  mapEntry: mapToTrendingShow,
  entrySchema: TrendingShowSchema,
});
