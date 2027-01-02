import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';
import { toImageUrl } from '#lib/features/image/toImageUrl.ts';
import { toTitleKey } from '#lib/requests/toTitleKey.ts';
import { findDefined } from '#lib/utils/string/findDefined.ts';
import { prependHttps } from '#lib/utils/url/prependHttps.ts';
import { isKnownGenre } from '#lib/utils/formatting/string/toTranslatedGenre.ts';
import { z } from 'zod';
import type { ShowEntry } from '../models/ShowEntry.ts';
import { mapToColors } from './mapToColors.ts';
import { mapToCover } from './mapToCover.ts';
import { mapToLogo } from './mapToLogo.ts';
import { mapToPoster } from './mapToPoster.ts';
import { mapToTrailerUrl } from './mapToTrailerUrl.ts';
import { mapToTraktRating } from './mapToTraktRating.ts';
import { TitleFieldsSchema } from './TitleFieldsSchema.ts';

// The fields a show maps from.
export const ShowFieldsSchema = TitleFieldsSchema.extend({
  first_aired: z.string().nullish(),
  last_aired: z.string().nullish(),
  airs: z
    .object({
      day: z.string().nullish(),
      time: z.string().nullish(),
      timezone: z.string().nullish(),
    })
    .nullish(),
  aired_episodes: z.number().nullish(),
  total_runtime: z.number().nullish(),
  network: z.string().nullish(),
});

export type ShowFields = z.infer<typeof ShowFieldsSchema>;

export function mapToShowEntry(show: ShowFields): ShowEntry {
  const poster = mapToPoster(show.images);
  const cover = mapToCover(show.images);
  const logo = mapToLogo(show.images);

  const thumbCandidate = findDefined(...(show.images?.thumb ?? []));

  const runtime = show.runtime ?? NaN;
  const episodeCount = show.aired_episodes ?? NaN;
  const totalRuntime = show.total_runtime ?? runtime * episodeCount;
  const effectiveReleaseDate = new Date(show.first_aired ?? MAX_DATE);

  return {
    id: show.ids.trakt,
    imdbId: show.ids.imdb,
    tmdbId: show.ids.tmdb,
    key: toTitleKey({ type: 'show', id: show.ids.trakt }),
    slug: show.ids.slug,
    type: 'show',
    title: show.title,
    originalTitle: show.original_title,
    runtime,
    year: show.year,
    tagline: show.tagline ?? '',
    country: show.country,
    languages: show.languages,
    poster,
    cover,
    logo,
    colors: mapToColors(show.colors?.poster),
    thumb: {
      url: toImageUrl({
        url: thumbCandidate,
        placeholder: cover.url.thumb,
      }),
    },
    genres: (show.genres ?? []).filter(isKnownGenre),
    status: show.status ?? 'unknown',
    overview: show.overview ?? '',
    trailer: mapToTrailerUrl(show.trailer),
    /**
     * Duplicate for compat with other entities.
     */
    airDate: effectiveReleaseDate,
    releaseDate: effectiveReleaseDate,
    effectiveReleaseDate,
    certification: show.certification,
    votes: show.votes ?? 0,
    plexSlug: show.ids.plex?.slug,
    postCredits: [],
    episode: {
      count: episodeCount,
    },
    totalRuntime,
    rating: mapToTraktRating(show.rating),
    network: show.network,
    airs:
      show.airs?.day && show.airs.time && show.airs.timezone
        ? {
            day: show.airs.day,
            time: show.airs.time,
            timezone: show.airs.timezone,
          }
        : undefined,
    homepage: prependHttps(show.homepage),
    updatedAt: show.updated_at ? new Date(show.updated_at) : undefined,
    lastAiredAt: show.last_aired ? new Date(show.last_aired) : undefined,
  };
}
