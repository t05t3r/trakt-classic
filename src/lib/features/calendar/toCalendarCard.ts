import type { MediaFanartCardProps } from '$lib/features/media-card/components/MediaFanartCardProps.ts';
import {
  type MediaCard,
  toMediaCard,
} from '$lib/features/media-card/toMediaCard.ts';
import { toMediaFanart } from '$lib/features/media-card/toMediaFanart.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import type { EpisodeType } from '$lib/requests/models/EpisodeType.ts';
import type { ImageUrl } from '$lib/requests/models/ImageUrlSchema.ts';

export type CalendarCardData = MediaCard<'movie' | 'episode'> & {
  fanart: MediaFanartCardProps['fanart'];
  logo?: ImageUrl;
  // An episode's caption; a movie has none.
  tags?: { episodeType: EpisodeType; airsAt: Date; network: string | Nil };
};

export function toCalendarCard(entry: CalendarEntry): CalendarCardData {
  if (entry.kind === 'movie') {
    const { movie } = entry;

    return {
      ...toMediaCard({ type: 'movie', movie }),
      fanart: toMediaFanart(movie),
      logo: movie.logo?.url.medium,
    };
  }

  const { show, episode, airsAt } = entry;

  return {
    ...toMediaCard({ type: 'episode', show, episode }),
    fanart: toMediaFanart(show),
    logo: show.logo?.url.medium,
    tags: { episodeType: episode.type, airsAt, network: show.network },
  };
}
