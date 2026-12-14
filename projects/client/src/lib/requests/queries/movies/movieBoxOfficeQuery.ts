import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { mapToMovieEntry } from '$lib/requests/_internal/mapToMovieEntry.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { MovieEntrySchema } from '$lib/requests/models/MovieEntry.ts';
import { time } from '$lib/utils/timing/time.ts';
import { z } from 'zod';

export const BoxOfficeMovieSchema = MovieEntrySchema.extend({
  revenue: z.number().optional(),
});
export type BoxOfficeMovie = z.infer<typeof BoxOfficeMovieSchema>;

// The SDK exports no type for a box office row.
type BoxOfficeAnswer = Awaited<
  ReturnType<ReturnType<typeof api>['movies']['boxoffice']>
>;
export type MovieBoxOfficeResponse = Extract<
  BoxOfficeAnswer,
  { status: 200 }
>['body'][number];

function mapToBoxOfficeMovie({
  revenue,
  movie,
}: MovieBoxOfficeResponse): BoxOfficeMovie {
  return {
    revenue,
    ...mapToMovieEntry(movie),
  };
}

const movieBoxOfficeRequest = ({ fetch }: ApiParams) =>
  api({ fetch })
    .movies
    .boxoffice({ query: { extended: 'full,images' } });

export const movieBoxOfficeQuery = defineQuery({
  key: 'movieBoxOffice',
  invalidations: [InvalidateAction.MarkAsWatched('movie')],
  dependencies: [],
  request: movieBoxOfficeRequest,
  mapper: (response) => response.body.map(mapToBoxOfficeMovie),
  schema: BoxOfficeMovieSchema.array(),
  ttl: time.hours(12),
});
