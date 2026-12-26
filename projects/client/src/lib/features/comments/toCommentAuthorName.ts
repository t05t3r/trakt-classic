import * as m from '$lib/features/i18n/messages.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { toDisplayableName } from '$lib/utils/profile/toDisplayableName.ts';

// The API still sends the name of an author who has deleted their account.
export function toCommentAuthorName(
  user: Pick<MediaComment['user'], 'username' | 'name' | 'isDeleted'>,
): string {
  return user.isDeleted
    ? m.text_comment_author_deleted()
    : toDisplayableName(user);
}
