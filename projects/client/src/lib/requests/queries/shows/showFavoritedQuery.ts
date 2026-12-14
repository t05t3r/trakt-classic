import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { getDiscoverPeriodDependencies } from '$lib/requests/_internal/getDiscoverPeriodDependencies.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { ShowEntrySchema } from '$lib/requests/models/ShowEntry.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { ShowFavoritedResponse } from '@trakt/api';
import { z } from 'zod';

export const FavoritedShowSchema = ShowEntrySchema.extend({
  userCount: z.number(),
});
export type FavoritedShow = z.infer<typeof FavoritedShowSchema>;

function mapToFavoritedShow({
  user_count,
  show,
}: ShowFavoritedResponse): FavoritedShow {
  return {
    userCount: user_count,
    ...mapToShowEntry(show),
  };
}

export const showFavoritedQuery = defineDiscoverListQuery({
  key: 'showFavorited',
  invalidations: [
    InvalidateAction.Favorited('show'),
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('episode'),
  ],
  ttl: time.hours(3),
  dependencies: getDiscoverPeriodDependencies,
  route: ({ client, params: { period }, query }) =>
    client.shows.favorited({ params: { period }, query }),
  mapEntry: mapToFavoritedShow,
  entrySchema: FavoritedShowSchema,
});
