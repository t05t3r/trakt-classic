import { genreOptionSchema } from '@trakt/api';

// Genres Trakt sends but the SDK's enum lacks (`tv-movie`) fail parses and have no label.
export function isKnownGenre(genre: unknown): boolean {
  return genreOptionSchema.safeParse(genre).success;
}
