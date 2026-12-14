import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { SHOW_DISCOVER_INVALIDATIONS } from '$lib/requests/_internal/SHOW_DISCOVER_INVALIDATIONS.ts';
import { ShowEntrySchema } from '$lib/requests/models/ShowEntry.ts';
import { time } from '$lib/utils/timing/time.ts';

export const showPopularQuery = defineDiscoverListQuery({
  key: 'showPopular',
  invalidations: SHOW_DISCOVER_INVALIDATIONS,
  ttl: time.hours(1),
  route: ({ client, query }) => client.shows.popular({ query }),
  mapEntry: mapToShowEntry,
  entrySchema: ShowEntrySchema,
});
