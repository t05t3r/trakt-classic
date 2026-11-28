import {
  defineHistoryQuery,
  type HistoryParams,
} from '$lib/requests/_internal/defineHistoryQuery.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MovieEntrySchema } from '$lib/requests/models/MovieEntry.ts';
import type { MovieActivityHistoryResponse } from '@trakt/api';
import { z } from 'zod';

type MovieActivityHistoryParams = HistoryParams & { id?: number };

export const MovieActivityHistorySchema = z.object({
  id: z.number(),
  key: z.string(),
  watchedAt: z.date(),
  movie: MovieEntrySchema,
  type: z.literal('movie'),
});
export type MovieActivityHistory = z.infer<typeof MovieActivityHistorySchema>;

export const mapToMovieActivityHistory = (
  historyMovie: MovieActivityHistoryResponse,
) => ({
  id: historyMovie.id,
  key: `movie-${historyMovie.id}`,
  watchedAt: new Date(historyMovie.watched_at),
  movie: mapToMovieEntry(historyMovie.movie),
  type: 'movie' as const,
});

export const movieActivityHistoryQuery = defineHistoryQuery({
  key: 'movieActivityHistory',
  invalidations: [InvalidateAction.MarkAsWatched('movie')],
  itemId: (params: MovieActivityHistoryParams) => params.id,
  route: ({ history, slug, itemId, query }) =>
    itemId
      ? history.movie({ params: { id: slug, item_id: `${itemId}` }, query })
      : history.movies({ params: { id: slug }, query }),
  mapEntries: (rows) => rows.map(mapToMovieActivityHistory),
  entrySchema: MovieActivityHistorySchema,
});
