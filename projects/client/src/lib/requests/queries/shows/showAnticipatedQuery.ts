import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { SHOW_DISCOVER_INVALIDATIONS } from '$lib/requests/_internal/SHOW_DISCOVER_INVALIDATIONS.ts';
import { ShowEntrySchema } from '$lib/requests/models/ShowEntry.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { ShowAnticipatedResponse } from '@trakt/api';
import { z } from 'zod';

export const AnticipatedShowSchema = ShowEntrySchema.extend({
  score: z.number(),
});
export type AnticipatedShow = z.infer<typeof AnticipatedShowSchema>;

function mapToAnticipatedShow({
  list_count,
  show,
}: ShowAnticipatedResponse): AnticipatedShow {
  return {
    score: list_count,
    ...mapToShowEntry(show),
  };
}

export const showAnticipatedQuery = defineDiscoverListQuery({
  key: 'showAnticipated',
  invalidations: SHOW_DISCOVER_INVALIDATIONS,
  ttl: time.hours(3),
  route: ({ client, query }) => client.shows.anticipated({ query }),
  mapEntry: mapToAnticipatedShow,
  entrySchema: AnticipatedShowSchema,
});
