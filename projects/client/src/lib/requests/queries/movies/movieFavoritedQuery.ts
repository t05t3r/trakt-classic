import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { getDiscoverPeriodDependencies } from '$lib/requests/_internal/getDiscoverPeriodDependencies.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MovieEntrySchema } from '$lib/requests/models/MovieEntry.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { MovieFavoritedResponse } from '@trakt/api';
import { z } from 'zod';

export const FavoritedMovieSchema = MovieEntrySchema.extend({
  userCount: z.number(),
});
export type FavoritedMovie = z.infer<typeof FavoritedMovieSchema>;

function mapToFavoritedMovie({
  user_count,
  movie,
}: MovieFavoritedResponse): FavoritedMovie {
  return {
    userCount: user_count,
    ...mapToMovieEntry(movie),
  };
}

export const movieFavoritedQuery = defineDiscoverListQuery({
  key: 'movieFavorited',
  invalidations: [
    InvalidateAction.Favorited('movie'),
    InvalidateAction.MarkAsWatched('movie'),
  ],
  ttl: time.hours(3),
  dependencies: getDiscoverPeriodDependencies,
  route: ({ client, params: { period }, query }) =>
    client.movies.favorited({ params: { period }, query }),
  mapEntry: mapToFavoritedMovie,
  entrySchema: FavoritedMovieSchema,
});
