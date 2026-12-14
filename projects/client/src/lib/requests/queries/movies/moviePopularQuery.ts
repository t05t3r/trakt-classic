import { defineDiscoverListQuery } from '$lib/requests/_internal/defineDiscoverListQuery.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { MOVIE_DISCOVER_INVALIDATIONS } from '$lib/requests/_internal/MOVIE_DISCOVER_INVALIDATIONS.ts';
import { MovieEntrySchema } from '$lib/requests/models/MovieEntry.ts';
import { time } from '$lib/utils/timing/time.ts';

export const moviePopularQuery = defineDiscoverListQuery({
  key: 'moviePopular',
  invalidations: MOVIE_DISCOVER_INVALIDATIONS,
  ttl: time.hours(1),
  route: ({ client, query }) => client.movies.popular({ query }),
  mapEntry: mapToMovieEntry,
  entrySchema: MovieEntrySchema,
});
