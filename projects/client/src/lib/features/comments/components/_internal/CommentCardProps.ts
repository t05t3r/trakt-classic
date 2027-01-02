import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { Snippet } from 'svelte';
import type { useCommentDelete } from '$lib/features/media-actions/stores/useCommentDelete.ts';
import type { CommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';

export type CommentCardProps = {
  comment: MediaComment;
  placement: 'block' | 'reply';
  facts: CommentFacts;
  // An id for the card's heading, so what belongs to the comment can point at it.
  headingId?: string;
  // A reply by the author of the comment on top.
  isOp?: boolean;
  // Shows the text uncut; one the viewer had opened keeps its Read less.
  isWhole?: boolean;
  // The comment the page's address points at: its date is no link, and a reply is marked.
  isCurrent?: boolean;
  // Deletes the comment; a reply's steps down its thread's figure too.
  remove: ReturnType<typeof useCommentDelete>['remove'];
  // Given whether the comment is leaving, when it takes no press.
  repliesToggle?: Snippet<[isLeaving: boolean]>;
};
