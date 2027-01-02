import type { WatchedMovie } from '$lib/features/auth/queries/currentUserWatchedMoviesQuery.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { getLatestDate } from '$lib/utils/date/getLatestDate.ts';
import { sum } from '$lib/utils/number/sum.ts';
import { findWatchedEpisode } from '../findWatchedEpisode.ts';
import type { WatchedInHistoryTarget } from '../isWatchedInHistory.ts';

type PlayHistory = Pick<WatchedMovie, 'plays' | 'watchedAt'>;

type FindPlayHistoryParams = {
  target: WatchedInHistoryTarget;
  history: UserHistory;
};

const sumPlays = (episodes: ReadonlyArray<PlayHistory>) =>
  sum(episodes.map(({ plays }) => plays));

// A Play of a special counts for its show, as one of any episode does.
export function findPlayHistory(
  { target, history }: FindPlayHistoryParams,
): PlayHistory | undefined {
  switch (target.type) {
    case 'movie':
      return history.movies.get(target.id);
    case 'episode':
      return findWatchedEpisode({
        history,
        showId: target.show.id,
        episodeId: target.id,
      });
    case 'season': {
      const episodes = (history.shows.get(target.show.id)?.episodes ?? [])
        .filter(({ season }) => season === target.number);
      const watchedAt = getLatestDate(
        episodes.map((episode) => episode.watchedAt),
      );

      return watchedAt && { plays: sumPlays(episodes), watchedAt };
    }
    case 'show': {
      const show = history.shows.get(target.id);

      return show &&
        { plays: sumPlays(show.episodes), watchedAt: show.watchedAt };
    }
  }
}
