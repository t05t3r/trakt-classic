import type { EpisodeType } from '#lib/requests/models/EpisodeType.ts';

export type HeroTagProps = {
  // A role, which can be long, is cut with an ellipsis.
  type: EpisodeType | 'credits' | 'role';
  text: string;
  // On a mouse hover, and in full for screen readers.
  tooltip?: string;
};
