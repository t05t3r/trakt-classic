import { defineRelatedQuery } from '$lib/requests/_internal/defineRelatedQuery.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { ShowEntrySchema } from '$lib/requests/models/ShowEntry.ts';

export const showRelatedQuery = defineRelatedQuery({
  key: 'showRelated',
  route: ({ client, path, query }) =>
    client.shows.related({ params: path, query }),
  mapEntry: mapToShowEntry,
  entrySchema: ShowEntrySchema,
});
