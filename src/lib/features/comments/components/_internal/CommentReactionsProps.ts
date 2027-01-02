import type { MediaComment } from '#lib/requests/models/MediaComment.ts';

export type CommentReactionsProps = {
  comment: MediaComment;
  // The card's action row, whose end the panels keep to on a phone.
  row: HTMLElement | Nil;
  // Takes no press, while the comment is leaving.
  isLocked?: boolean;
};
