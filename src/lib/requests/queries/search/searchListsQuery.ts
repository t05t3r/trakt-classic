import { defineSearchQuery } from '#lib/requests/_internal/defineSearchQuery.ts';
import { mapToMediaListSummary } from '#lib/requests/_internal/mapToMediaListSummary.ts';
import { MediaListSummarySchema } from '#lib/requests/models/MediaListSummary.ts';

export const searchListsQuery = defineSearchQuery({
  key: 'searchLists',
  apiType: () => 'list',
  mapHit: ({ list }) => (list ? mapToMediaListSummary(list) : undefined),
  entrySchema: MediaListSummarySchema,
});
