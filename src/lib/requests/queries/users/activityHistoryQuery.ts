import {
  defineHistoryQuery,
  type HistoryParams,
} from '#lib/requests/_internal/defineHistoryQuery.ts';
import { mapToEpisodeActivityHistory } from '#lib/requests/_internal/mapToEpisodeActivityHistory.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import type {
  ActivityHistoryResponse,
  EpisodeActivityHistoryResponse,
  MovieActivityHistoryResponse,
} from '@trakt/api';
import { z } from 'zod';
import { EpisodeActivityHistorySchema } from './episodeActivityHistoryQuery.ts';
import {
  mapToMovieActivityHistory,
  MovieActivityHistorySchema,
} from './movieActivityHistoryQuery.ts';

type ActivityHistoryParams = HistoryParams & { seasonId?: number };

const HistorySchema = z.discriminatedUnion('type', [
  EpisodeActivityHistorySchema,
  MovieActivityHistorySchema,
]);
export type ActivityHistory = z.infer<typeof HistorySchema>;

type ValidHistoryItemResponse = MovieActivityHistoryResponse | EpisodeActivityHistoryResponse;

function isValidHistoryItemResponse(
  response: ActivityHistoryResponse,
): response is ValidHistoryItemResponse {
  return (
    (response.type === 'movie' && Boolean(response.movie)) ||
    (response.type === 'episode' && Boolean(response.episode) && Boolean(response.show))
  );
}

export const activityHistoryQuery = defineHistoryQuery({
  key: 'activityHistory:v2',
  invalidations: [
    InvalidateAction.MarkAsWatched('episode'),
    InvalidateAction.MarkAsWatched('movie'),
    InvalidateAction.MarkAsWatched('show'),
  ],
  itemId: (params: ActivityHistoryParams) => params.seasonId,
  route: ({ history, slug, itemId, query }) =>
    itemId
      ? history.typedItem({
          params: { id: slug, type: 'seasons', item_id: `${itemId}` },
          query,
        })
      : history.all({ params: { id: slug }, query }),
  mapEntries: (rows) =>
    rows
      .filter(isValidHistoryItemResponse)
      .map((item) =>
        item.type === 'movie' ? mapToMovieActivityHistory(item) : mapToEpisodeActivityHistory(item),
      ),
  entrySchema: HistorySchema,
});
