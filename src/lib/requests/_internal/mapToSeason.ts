import { mapToPoster } from '#lib/requests/_internal/mapToPoster.ts';
import { mapToTraktRating } from '#lib/requests/_internal/mapToTraktRating.ts';
import { toDistinctSeasonTitle } from '#lib/requests/_internal/toDistinctSeasonTitle.ts';
import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';
import { findDefined } from '#lib/utils/string/findDefined.ts';
import { z } from 'zod';
import type { Season } from '../models/Season.ts';

// The fields a season maps from.
export const SeasonFieldsSchema = z.object({
  number: z.number(),
  ids: z.object({ trakt: z.number() }),
  title: z.string().nullish(),
  overview: z.string().nullish(),
  first_aired: z.string().nullish(),
  episode_count: z.number().nullish(),
  aired_episodes: z.number().nullish(),
  total_runtime: z.number().nullish(),
  network: z.string().nullish(),
  rating: z.number().nullish(),
  votes: z.number().nullish(),
  images: z.object({ poster: z.array(z.string()) }).nullish(),
});

export type SeasonFields = z.infer<typeof SeasonFieldsSchema>;

export const mapToSeason = (item: SeasonFields): Season => {
  const poster = findDefined(
    ...(item.images?.poster ?? []),
  );

  const episodeCount = item.episode_count ?? 0;

  return {
    id: item.ids.trakt,
    key: `season-${item.ids.trakt}`,
    number: item.number,
    title: toDistinctSeasonTitle(item.title),
    episodes: {
      count: episodeCount,
      aired: Math.min(item.aired_episodes ?? episodeCount, episodeCount),
    },
    poster: poster ? mapToPoster(item.images) : undefined,
    airDate: new Date(item.first_aired ?? MAX_DATE),
    overview: item.overview ?? null,
    rating: mapToTraktRating(item.rating),
    votes: item.votes ?? null,
    network: item.network,
    totalRuntime: item.total_runtime ?? NaN,
  };
};
