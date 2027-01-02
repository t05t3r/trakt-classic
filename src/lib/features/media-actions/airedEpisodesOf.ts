import type { AirableTarget } from './hasTargetAired.ts';

/** How many episodes of a show or a season have aired. */
export function airedEpisodesOf(
  target: Extract<AirableTarget, { type: 'show' | 'season' }>,
): number {
  return target.type === 'show' ? target.episode.count : target.episodes.aired;
}
