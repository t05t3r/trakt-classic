import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { getDiscoverPeriodDependencies } from '$lib/requests/_internal/getDiscoverPeriodDependencies.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { MOVIE_DISCOVER_INVALIDATIONS } from '$lib/requests/_internal/MOVIE_DISCOVER_INVALIDATIONS.ts';
import { TrendingMovieSchema } from '$lib/requests/queries/movies/movieTrendingQuery.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { MovieWatchedResponse } from '@trakt/api';
import { z } from 'zod';

export const WatchedMovieSchema = TrendingMovieSchema.extend({
  plays: z.number(),
});
export type WatchedMovie = z.infer<typeof WatchedMovieSchema>;

function mapToWatchedMovie({
  watcher_count,
  play_count,
  movie,
}: MovieWatchedResponse): WatchedMovie {
  return {
    watchers: watcher_count,
    plays: play_count,
    ...mapToMovieEntry(movie),
  };
}

export const movieWatchedQuery = defineDiscoverListQuery({
  key: 'movieWatched',
  invalidations: MOVIE_DISCOVER_INVALIDATIONS,
  ttl: time.hours(3),
  dependencies: getDiscoverPeriodDependencies,
  route: ({ client, params: { period }, query }) =>
    client.movies.watched({ params: { period }, query }),
  mapEntry: mapToWatchedMovie,
  entrySchema: WatchedMovieSchema,
});
