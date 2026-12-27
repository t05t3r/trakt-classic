import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { time } from '$lib/utils/timing/time.ts';

const BLOCKED_AGE = time.weeks(2);

/** Whether Trakt would refuse to delete a comment, for its age and its replies. */
export function isDeleteBlocked(
  { createdAt, replyCount }: Pick<MediaComment, 'createdAt' | 'replyCount'>,
): boolean {
  return replyCount > 0 && Date.now() - createdAt.getTime() >= BLOCKED_AGE;
}
