import { PLACEHOLDERS } from '#lib/features/image/placeholders.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';
import { findDefined } from '#lib/utils/string/findDefined.ts';
import { z } from 'zod';
import type { EpisodeEntry } from '../models/EpisodeEntry.ts';
import {
  EpisodeTypeSchema,
  EpisodeUnknownType,
} from '../models/EpisodeType.ts';
import { mapToImage } from './mapToImage.ts';
import { mapToPostCredits } from './mapToPostCredits.ts';
import { mapToTraktRating } from './mapToTraktRating.ts';

// The fields an episode maps from.
export const EpisodeFieldsSchema = z.object({
  season: z.number(),
  number: z.number(),
  ids: z.object({ trakt: z.number(), imdb: z.string().nullish() }),
  number_abs: z.number().nullish(),
  title: z.string().nullish(),
  overview: z.string().nullish(),
  first_aired: z.string().nullish(),
  released: z.string().nullish(),
  effective_release_date: z.string().nullish(),
  episode_type: EpisodeTypeSchema.nullish(),
  runtime: z.number().nullish(),
  rating: z.number().nullish(),
  votes: z.number().nullish(),
  comment_count: z.number().nullish(),
  updated_at: z.string().nullish(),
  after_credits: z.boolean().nullish(),
  during_credits: z.boolean().nullish(),
  images: z.object({ screenshot: z.array(z.string()) }).nullish(),
});

export type EpisodeFields = z.infer<typeof EpisodeFieldsSchema>;

export function mapToEpisodeEntry(
  episodeResponse: EpisodeFields | Nil,
): EpisodeEntry {
  const episode = assertDefined(
    episodeResponse,
    'Episode response is undefined',
  );
  const posterCandidate = findDefined(...(episode.images?.screenshot ?? []));

  const airDate = new Date(episode.first_aired ?? MAX_DATE);
  const releaseDate = new Date(episode.released ?? MAX_DATE);
  const effectiveReleaseDate = new Date(
    episode.effective_release_date ?? MAX_DATE,
  );

  return {
    id: episode.ids.trakt,
    imdbId: episode.ids.imdb,
    key: `episode-${episode.ids.trakt}`,
    type: episode.episode_type ?? EpisodeUnknownType.unknown,
    title: episode.title ?? '',
    overview: episode.overview ?? '',
    season: episode.season,
    genres: [],
    number: episode.number,
    ...(episode.number_abs != null ? { numberAbs: episode.number_abs } : {}),
    runtime: episode.runtime ?? NaN,
    cover: {
      url: mapToImage({
        candidate: posterCandidate,
        placeholder: PLACEHOLDERS.fanart,
      }),
    },
    airDate,
    releaseDate,
    effectiveReleaseDate,
    year: effectiveReleaseDate.getFullYear(),
    postCredits: mapToPostCredits(episode),
    rating: mapToTraktRating(episode.rating),
    ...(episode.votes != null ? { votes: episode.votes } : {}),
    commentCount: episode.comment_count,
    ...(episode.updated_at ? { updatedAt: new Date(episode.updated_at) } : {}),
  };
}
