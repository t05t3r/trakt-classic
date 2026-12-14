import { z } from 'zod';
import { isKnownGenre } from './isKnownGenre.ts';

const OwnGenresSchema = z.object({
  genres: z.array(z.unknown()).transform((genres) =>
    genres.filter(isKnownGenre)
  ),
}).passthrough();

function parsedOr(schema: z.ZodTypeAny, value: unknown): unknown {
  const parsed = schema.safeParse(value);
  return parsed.success ? parsed.data : value;
}

function withOwnKnownGenres(value: unknown): unknown {
  return parsedOr(OwnGenresSchema, value);
}

const MediaMembersSchema = z.object({
  movie: z.unknown().transform(withOwnKnownGenres),
  show: z.unknown().transform(withOwnKnownGenres),
}).partial().passthrough();

export function withKnownGenres(value: unknown): unknown {
  return parsedOr(MediaMembersSchema, withOwnKnownGenres(value));
}
