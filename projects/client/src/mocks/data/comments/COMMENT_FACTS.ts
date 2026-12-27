import type { CommentFacts } from '$lib/features/comments/stores/useCommentFacts.ts';
import { HERETIC_ADDRESS } from '$mocks/data/movies/HERETIC_ADDRESS.ts';
import { VIEWER_ID } from '$mocks/data/users/VIEWER_ID.ts';

// The facts a comment's card of Heretic takes, for the mocked viewer, who has not watched it.
export const COMMENT_FACTS: CommentFacts = {
  title: HERETIC_ADDRESS,
  viewerId: VIEWER_ID,
  commentingBlocked: false,
  isWatched: false,
  hidesSpoilers: false,
};
