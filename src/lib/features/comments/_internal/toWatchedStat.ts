import * as m from '$lib/features/i18n/messages.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { countText } from '$lib/utils/formatting/number/countText.ts';
import { toFlooredPercentage } from '$lib/utils/formatting/number/toFlooredPercentage.ts';
import type { ProgressCount } from '$lib/utils/media/isProgressComplete.ts';

type WatchedStatParams = {
  stats: MediaComment['user']['stats'];
  airedEpisodes?: number | Nil;
};

export type WatchedStat = {
  figure: string;
  word: string;
  // Behind a share alone; plays say all there is.
  episodes?: ProgressCount;
};

function hasAiredCount(airedEpisodes: number | Nil): airedEpisodes is number {
  return typeof airedEpisodes === 'number' &&
    Number.isFinite(airedEpisodes) &&
    airedEpisodes > 0;
}

function playsStat(playCount: number): WatchedStat | undefined {
  if (playCount === 0) return undefined;

  const { figure, word } = countText.parts({ count: playCount, unit: 'plays' });
  return { figure, word };
}

function percentStat(
  { completed, total }: ProgressCount,
): WatchedStat | undefined {
  if (completed === 0) return undefined;

  return {
    figure: toFlooredPercentage({ value: completed, total }),
    word: m.text_comment_watched(),
    // Capped as the share is, so its tag and its figures agree.
    episodes: { completed: Math.min(completed, total), total },
  };
}

export function toWatchedStat(
  { stats, airedEpisodes }: WatchedStatParams,
): WatchedStat | undefined {
  if (!hasAiredCount(airedEpisodes)) return playsStat(stats.playCount);

  return percentStat({
    completed: stats.completedCount,
    total: airedEpisodes,
  });
}
