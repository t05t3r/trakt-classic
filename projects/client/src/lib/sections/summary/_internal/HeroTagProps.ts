import type { EpisodeType } from '$lib/requests/models/EpisodeType.ts';

export type HeroTagProps = {
  type: EpisodeType | 'credits';
  text: string;
  // On a mouse hover, and in full for screen readers.
  tooltip?: string;
};
