import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import type { CommentLanguage } from '$lib/requests/models/CommentLanguage.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { ShownComments } from '$lib/features/comments/withCommentFacts.ts';

export type CommentCardsProps = {
  status: SectionStatus<ShownComments<ReadonlyArray<MediaComment>>>;
  // The language an empty read came back for.
  language: CommentLanguage;
  // The id of what describes the retry.
  describedBy?: string;
  // The most cards shown; every comment read by default.
  max?: number;
};
