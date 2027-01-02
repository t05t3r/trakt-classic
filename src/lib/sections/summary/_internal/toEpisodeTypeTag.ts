import { EPISODE_TYPE_TEXT } from '$lib/components/badges/EPISODE_TYPE_TEXT.ts';
import type { EpisodeType } from '$lib/requests/models/EpisodeType.ts';
import type { HeroTagProps } from './HeroTagProps.ts';

export function toEpisodeTypeTag(
  type: EpisodeType,
): HeroTagProps | undefined {
  const text = EPISODE_TYPE_TEXT[type];

  return text ? { type, text: text() } : undefined;
}
