import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { MOVIE_DISCOVER_INVALIDATIONS } from '$lib/requests/_internal/MOVIE_DISCOVER_INVALIDATIONS.ts';
import { MovieEntrySchema } from '$lib/requests/models/MovieEntry.ts';
import { time } from '$lib/utils/timing/time.ts';
import type { MovieAnticipatedResponse } from '@trakt/api';
import { z } from 'zod';

export const AnticipatedMovieSchema = MovieEntrySchema.extend({
  score: z.number(),
});
export type AnticipatedMovie = z.infer<typeof AnticipatedMovieSchema>;

function mapToAnticipatedMovie({
  list_count,
  movie,
}: MovieAnticipatedResponse): AnticipatedMovie {
  return {
    score: list_count,
    ...mapToMovieEntry(movie),
  };
}

export const movieAnticipatedQuery = defineDiscoverListQuery({
  key: 'movieAnticipated',
  invalidations: MOVIE_DISCOVER_INVALIDATIONS,
  ttl: time.hours(3),
  route: ({ client, query }) => client.movies.anticipated({ query }),
  mapEntry: mapToAnticipatedMovie,
  entrySchema: AnticipatedMovieSchema,
});
