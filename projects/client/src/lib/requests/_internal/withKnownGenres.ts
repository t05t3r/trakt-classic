import { z } from 'zod';
import { isKnownGenre } from './isKnownGenre.ts';
import { parsedOr } from './parsedOr.ts';

const OwnGenresSchema = z.object({
  genres: z.array(z.unknown()).transform((genres) =>
    genres.filter(isKnownGenre)
  ),
}).passthrough();

function withOwnKnownGenres(value: unknown): unknown {
  return parsedOr({ schema: OwnGenresSchema, value, fallback: value });
}

const MediaMembersSchema = z.object({
  movie: z.unknown().transform(withOwnKnownGenres),
  show: z.unknown().transform(withOwnKnownGenres),
}).partial().passthrough();

export function withKnownGenres(value: unknown): unknown {
  const withOwn = withOwnKnownGenres(value);
  return parsedOr({
    schema: MediaMembersSchema,
    value: withOwn,
    fallback: withOwn,
  });
}
