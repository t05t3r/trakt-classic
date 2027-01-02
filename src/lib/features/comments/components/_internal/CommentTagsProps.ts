import type { MediaComment } from '$lib/requests/models/MediaComment.ts';

export type CommentTagsProps = {
  comment: MediaComment;
  airedEpisodes?: number;
  // A reply by the author of the comment on top.
  isOp: boolean;
  // Its author marked it, or wrote it wholly in spoiler tags.
  isMarked: boolean;
};
