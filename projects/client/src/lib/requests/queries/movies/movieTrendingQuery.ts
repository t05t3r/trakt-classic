import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { MOVIE_DISCOVER_INVALIDATIONS } from '$lib/requests/_internal/MOVIE_DISCOVER_INVALIDATIONS.ts';
import { MovieEntrySchema } from '$lib/requests/models/MovieEntry.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { MovieTrendingResponse } from '@trakt/api';
import { z } from 'zod';

export const TrendingMovieSchema = MovieEntrySchema.extend({
  watchers: z.number(),
});
export type TrendingMovie = z.infer<typeof TrendingMovieSchema>;

function mapToTrendingMovie({
  watchers,
  movie,
}: MovieTrendingResponse): TrendingMovie {
  return {
    watchers,
    ...mapToMovieEntry(movie),
  };
}

export const movieTrendingQuery = defineDiscoverListQuery({
  key: 'movieTrending',
  invalidations: MOVIE_DISCOVER_INVALIDATIONS,
  ttl: time.hours(1),
  route: ({ client, query }) => client.movies.trending({ query }),
  mapEntry: mapToTrendingMovie,
  entrySchema: TrendingMovieSchema,
});
