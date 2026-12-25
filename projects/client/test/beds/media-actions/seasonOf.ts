import type { WatchedInHistoryTarget } from '$lib/features/media-actions/isWatchedInHistory.ts';

type SeasonOfParams = { show: number; number: number; aired: number };

export const seasonOf = (
  { show, number, aired }: SeasonOfParams,
): WatchedInHistoryTarget => ({
  type: 'season',
  number,
  episodes: { aired },
  show: { id: show },
});
