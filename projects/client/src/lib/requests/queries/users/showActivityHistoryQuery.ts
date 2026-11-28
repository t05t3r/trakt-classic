import {
  defineHistoryQuery,
  type HistoryParams,
} from '$lib/requests/_internal/defineHistoryQuery.ts';
import { mapToEpisodeActivityHistory } from '$lib/requests/_internal/mapToEpisodeActivityHistory.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { EpisodeActivityHistorySchema } from '$lib/requests/queries/users/episodeActivityHistoryQuery.ts';

export type ShowActivityHistoryParams = HistoryParams & { id?: number };

export const showActivityHistoryQuery = defineHistoryQuery({
  key: 'showActivityHistory',
  invalidations: [
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('episode'),
  ],
  itemId: (params: ShowActivityHistoryParams) => params.id,
  route: ({ history, slug, itemId, query }) =>
    itemId
      ? history.show({ params: { id: slug, item_id: `${itemId}` }, query })
      : history.shows({ params: { id: slug }, query }),
  mapEntries: (rows) => rows.map(mapToEpisodeActivityHistory),
  entrySchema: EpisodeActivityHistorySchema,
});
