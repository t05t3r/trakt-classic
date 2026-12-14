import { defineRelatedQuery } from '$lib/requests/_internal/defineRelatedQuery.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { MovieEntrySchema } from '$lib/requests/models/MovieEntry.ts';

export const movieRelatedQuery = defineRelatedQuery({
  key: 'movieRelated',
  route: ({ client, path, query }) =>
    client.movies.related({ params: path, query }),
  mapEntry: mapToMovieEntry,
  entrySchema: MovieEntrySchema,
});
