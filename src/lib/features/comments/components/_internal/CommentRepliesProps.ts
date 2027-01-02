import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import type { CommentFacts } from '#lib/features/comments/stores/useCommentFacts.ts';

export type CommentRepliesProps = {
  // The comment replied to.
  comment: MediaComment;
  facts: CommentFacts;
  // The id of the replied comment's heading, which describes the retry.
  describedBy: string;
  // The id of the comment the page's address points at.
  currentId?: number;
  // Told each state of their read, and the replies again as one is deleted.
  onread: (status: SectionStatus<ReadonlyArray<MediaComment>>) => void;
};
