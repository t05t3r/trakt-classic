import { SPECIALS } from '$lib/utils/media/SPECIALS.ts';
import { sum } from '$lib/utils/number/sum.ts';

export function countWatchedEpisodes(
  playsPerSeason: ReadonlyMap<number, number>,
): number {
  return sum(
    [...playsPerSeason.entries()]
      .filter(([season]) => season !== SPECIALS)
      .map(([, count]) => count),
  );
}
