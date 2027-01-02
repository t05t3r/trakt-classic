import { WATCHLIST_SEASON_ROW } from '$mocks/data/sync/WATCHLIST_SEASON_ROW.ts';

// Trakt sends a season it has no date for with a null air date and no
// episodes, as it sent Big Brother (AU) season 17.
export const UnairedSeasonWatchlistResponseMock = [
  {
    ...WATCHLIST_SEASON_ROW,
    season: {
      ...WATCHLIST_SEASON_ROW.season,
      first_aired: null,
      episode_count: 0,
      total_runtime: 0,
      aired_episodes: 0,
    },
  },
];
