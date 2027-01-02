import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { CommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';

export type CommentThreadProps = {
  comment: MediaComment;
  facts: CommentFacts;
  // On a comment's own page, the id its address points at: the comment on top is
  // uncut, and its replies are open on arrival with that one marked.
  currentId?: number;
};
