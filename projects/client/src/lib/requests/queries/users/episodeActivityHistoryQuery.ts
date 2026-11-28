import {
  defineHistoryQuery,
  type HistoryParams,
} from '$lib/requests/_internal/defineHistoryQuery.ts';
import { mapToEpisodeActivityHistory } from '$lib/requests/_internal/mapToEpisodeActivityHistory.ts';
import { EpisodeEntrySchema } from '$lib/requests/models/EpisodeEntry.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { ShowEntrySchema } from '$lib/requests/models/ShowEntry.ts';
import { z } from 'zod';

type EpisodeActivityHistoryParams = HistoryParams & { id?: number };

export const EpisodeActivityHistorySchema = z.object({
  id: z.number(),
  key: z.string(),
  watchedAt: z.date(),
  episode: EpisodeEntrySchema,
  show: ShowEntrySchema,
  type: z.literal('episode'),
});
export type EpisodeActivityHistory = z.infer<
  typeof EpisodeActivityHistorySchema
>;

export const episodeActivityHistoryQuery = defineHistoryQuery({
  key: 'episodeHistory',
  invalidations: [
    InvalidateAction.MarkAsWatched('episode'),
    InvalidateAction.MarkAsWatched('show'),
  ],
  itemId: (params: EpisodeActivityHistoryParams) => params.id,
  route: ({ history, slug, itemId, query }) =>
    itemId
      ? history.episode({ params: { id: slug, item_id: `${itemId}` }, query })
      : history.episodes({ params: { id: slug }, query }),
  mapEntries: (rows) => rows.map(mapToEpisodeActivityHistory),
  entrySchema: EpisodeActivityHistorySchema,
});
