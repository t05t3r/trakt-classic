import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { ReactionType } from '$lib/requests/models/ReactionType.ts';
import type { CommentReactionsProps } from './CommentReactionsProps.ts';

type Reactions = MediaComment['reactions'];

export type ReactionGroupProps = Pick<CommentReactionsProps, 'row'> & {
  // Every kind, in the group's order.
  reactions: Reactions;
  // The kinds the group shows, a part for each.
  parts: Reactions;
  own: ReactionType | Nil;
  isInert: boolean;
  // The pressed part, until the answer.
  busyPart: ReactionType | undefined;
  onpress: (kind: ReactionType) => void;
  onpick: (kind: ReactionType) => void;
};
