import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { CommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';

export type CommentRepliesProps = {
  // The comment replied to.
  comment: MediaComment;
  facts: CommentFacts;
  // The id of the replied comment's heading, which describes the retry.
  describedBy: string;
  // The id of the comment the page's address points at.
  currentId?: number;
  // Told the replies each time they are read, or one of them is deleted.
  onload: (replies: ReadonlyArray<MediaComment>) => void;
};
