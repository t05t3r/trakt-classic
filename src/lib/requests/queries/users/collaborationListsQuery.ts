import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { mapToMediaListSummary } from '$lib/requests/_internal/mapToMediaListSummary.ts';
import { requestCollaborationLists } from '$lib/requests/_internal/requestCollaborationLists.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MediaListSummarySchema } from '$lib/requests/models/MediaListSummary.ts';
import { time } from '$lib/utils/timing/time.ts';

export const collaborationListsQuery = defineQuery({
  key: 'collaborationLists',
  invalidations: [InvalidateAction.Listed],
  dependencies: [],
  request: requestCollaborationLists,
  mapper: (response) => response.body.map(mapToMediaListSummary),
  schema: MediaListSummarySchema.array(),
  ttl: time.minutes(30),
});
