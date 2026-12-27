export const ConfirmationType = {
  RemoveFromHistory: 'remove-from-history',
  MarkShowWatched: 'mark-show-watched',
  RestoreShow: 'restore-show',
  RemovePlay: 'remove-play',
  WatchRemaining: 'watch-remaining',
  HideWholeShow: 'hide-whole-show',
  DeleteComment: 'delete-comment',
} as const;

export type ConfirmationType =
  typeof ConfirmationType[keyof typeof ConfirmationType];
