const ALL_TYPES = ['movie', 'show', 'season', 'episode'] as const;

export const LIST_TYPES = {
  watchlist: ALL_TYPES,
  favorites: ['movie', 'show'],
  list: ALL_TYPES,
} as const;

export type ListDisplayType =
  (typeof LIST_TYPES)[keyof typeof LIST_TYPES][number];
