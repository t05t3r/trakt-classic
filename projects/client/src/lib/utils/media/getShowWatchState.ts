import type { WatchedShow } from '$lib/features/auth/queries/currentUserWatchedShowsQuery.ts';
import { countWatchedEpisodes } from '$lib/utils/media/countWatchedEpisodes.ts';

type ShowWatchStateProps = {
  watchedShow: WatchedShow | Nil;
  episodeCount: number | Nil;
};

type ShowWatchState = {
  isWatched: boolean;
};

const EMPTY_STATE: ShowWatchState = {
  isWatched: false,
};

/**
 * Canonical show watch state, shared by every poster/status surface so they
 * never disagree. "Watched" means every regular (non-special) episode has been
 * seen at least once; a missing/zero episode count can never be "watched".
 */
export function getShowWatchState(
  { watchedShow, episodeCount }: ShowWatchStateProps,
): ShowWatchState {
  if (!watchedShow) {
    return EMPTY_STATE;
  }

  const watchedEpisodeCount = countWatchedEpisodes(watchedShow.playsPerSeason);
  const isWatched = episodeCount != null && episodeCount > 0 &&
    watchedEpisodeCount >= episodeCount;

  return { isWatched };
}
