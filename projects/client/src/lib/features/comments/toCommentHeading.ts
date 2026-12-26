import * as m from '$lib/features/i18n/messages.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { toCommentAuthorName } from './toCommentAuthorName.ts';

// What names a comment: its kind and its author.
export function toCommentHeading(
  { isReview, user }: Pick<MediaComment, 'isReview' | 'user'>,
): string {
  const name = toCommentAuthorName(user);

  return isReview
    ? m.text_comment_review_by({ name })
    : m.text_comment_shout_by({ name });
}
