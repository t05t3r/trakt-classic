// The Classic history URL of each item type, for an item with id 12.
export const HISTORY_ITEM_URLS = [
  { type: 'movie', url: '/users/me/history?movie=12' },
  { type: 'episode', url: '/users/me/history?episode=12' },
  { type: 'show', url: '/users/me/history/episodes?show=12' },
  { type: 'season', url: '/users/me/history/episodes?season=12' },
] as const;
