import {
  defineSearchQuery,
  type SearchQueryParams,
} from '$lib/requests/_internal/defineSearchQuery.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { mapToShowEntry } from '$lib/requests/_internal/mapToShowEntry.ts';
import { MovieEntrySchema } from '$lib/requests/models/MovieEntry.ts';
import type { MediaSearchType } from '$lib/requests/models/SearchType.ts';
import { ShowEntrySchema } from '$lib/requests/models/ShowEntry.ts';
import type { SearchResultResponse } from '@trakt/api';
import { z } from 'zod';

type SearchMediaParams = SearchQueryParams & {
  type: MediaSearchType;
};

export const MediaSearchHitSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('movie'), movie: MovieEntrySchema }),
  z.object({ type: z.literal('show'), show: ShowEntrySchema }),
]);

export type MediaSearchHit = z.infer<typeof MediaSearchHitSchema>;

const API_TYPES = {
  media: 'movie,show',
  shows: 'show',
  movies: 'movie',
} as const;

export function mapToMediaSearchHit(
  { movie, show }: Pick<SearchResultResponse, 'type' | 'movie' | 'show'>,
): MediaSearchHit | undefined {
  if (movie) return { type: 'movie', movie: mapToMovieEntry(movie) };
  if (show) return { type: 'show', show: mapToShowEntry(show) };

  return undefined;
}

export const searchMediaQuery = defineSearchQuery({
  key: 'searchMedia',
  apiType: ({ type }: SearchMediaParams) => API_TYPES[type],
  mapHit: mapToMediaSearchHit,
  entrySchema: MediaSearchHitSchema,
});
