import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { api, type ApiParams } from '$lib/requests/api.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { EpisodeStatsSchema } from '$lib/requests/models/EpisodeStats.ts';
import { time } from '$lib/utils/timing/time.ts';
import { mapToEpisodeStats } from '$lib/requests/_internal/mapToEpisodeStats.ts';

type EpisodeStatsParams = {
  slug: string;
  season: number;
  episode: number;
  // False reads only what another read of the episode cached.
  enabled?: boolean;
} & ApiParams;

const episodeStatsRequest = (
  { fetch, slug, season, episode }: EpisodeStatsParams,
) =>
  api({ fetch })
    .shows
    .episode
    .stats({
      params: {
        id: slug,
        season,
        episode,
      },
    });

export const episodeStatsQuery = defineQuery({
  key: 'episodeStats',
  invalidations: ({ slug, season, episode }) => [
    InvalidateAction.Commented({ type: 'episode', slug, season, episode }),
  ],
  dependencies: (params) => [params.slug, params.season, params.episode],
  request: episodeStatsRequest,
  mapper: (response) => mapToEpisodeStats(response.body),
  schema: EpisodeStatsSchema,
  ttl: time.minutes(30),
  enabled: (params) => params.enabled ?? true,
});
