import { toTitleKey } from '#lib/requests/toTitleKey.ts';
import { parseDateOnly } from '#lib/utils/date/parseDateOnly.ts';
import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';
import { prependHttps } from '#lib/utils/url/prependHttps.ts';
import { isKnownGenre } from '#lib/utils/formatting/string/toTranslatedGenre.ts';
import { z } from 'zod';
import type { MovieEntry } from '../models/MovieEntry.ts';
import { mapToColors } from './mapToColors.ts';
import { mapToCover } from './mapToCover.ts';
import { mapToLogo } from './mapToLogo.ts';
import { mapToPostCredits } from './mapToPostCredits.ts';
import { mapToPoster } from './mapToPoster.ts';
import { mapToTrailerUrl } from './mapToTrailerUrl.ts';
import { mapToTraktRating } from './mapToTraktRating.ts';
import { TitleFieldsSchema } from './TitleFieldsSchema.ts';

// The fields a movie maps from.
export const MovieFieldsSchema = TitleFieldsSchema.extend({
  released: z.string().nullish(),
  after_credits: z.boolean().nullish(),
  during_credits: z.boolean().nullish(),
});

export type MovieFields = z.infer<typeof MovieFieldsSchema>;

function mapMovieCertificationResponse(
  certification: string | Nil,
) {
  const hasValidCertification = certification && certification !== 'undefined';
  if (!hasValidCertification) {
    return undefined;
  }

  return certification;
}

export function mapToMovieEntry(
  movie: MovieFields,
): MovieEntry {
  const poster = mapToPoster(movie.images);
  const cover = mapToCover(movie.images);
  const logo = mapToLogo(movie.images);
  const effectiveReleaseDate = parseDateOnly(movie.released) ??
    new Date(MAX_DATE);

  return {
    id: movie.ids.trakt,
    imdbId: movie.ids.imdb,
    tmdbId: movie.ids.tmdb,
    key: toTitleKey({ type: 'movie', id: movie.ids.trakt }),
    slug: movie.ids.slug,
    type: 'movie',
    title: movie.title,
    originalTitle: movie.original_title,
    runtime: movie.runtime ?? NaN,
    year: movie.year,
    tagline: movie.tagline ?? '',
    country: movie.country,
    languages: movie.languages,
    colors: mapToColors(movie.colors?.poster),
    poster,
    cover,
    logo,
    thumb: {
      url: cover.url.thumb,
    },
    genres: (movie.genres ?? []).filter(isKnownGenre),
    status: movie.status ?? 'unknown',
    overview: movie.overview ?? '',
    trailer: mapToTrailerUrl(movie.trailer),
    /**
     * Duplicate for compat with other entities.
     */
    airDate: effectiveReleaseDate,
    releaseDate: effectiveReleaseDate,
    effectiveReleaseDate,
    certification: mapMovieCertificationResponse(movie.certification),
    votes: movie.votes ?? 0,
    plexSlug: movie.ids.plex?.slug,
    postCredits: mapToPostCredits(movie),
    rating: mapToTraktRating(movie.rating),
    homepage: prependHttps(movie.homepage),
    updatedAt: movie.updated_at ? new Date(movie.updated_at) : undefined,
  };
}
