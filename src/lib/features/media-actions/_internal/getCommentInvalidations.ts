import {
  InvalidateAction,
  type InvalidateActionOptions,
} from '#lib/requests/models/InvalidateAction.ts';
import type { TitleAddress } from '#lib/requests/models/TitleAddress.ts';

// What a change of the number of comments on a title makes stale.
export function getCommentInvalidations(
  title: TitleAddress,
): ReadonlyArray<InvalidateActionOptions> {
  const own = InvalidateAction.Commented(title);
  // A season's episodes come with their numbers of comments.
  return title.type === 'episode'
    ? [own, InvalidateAction.CommentedIn(title)]
    : [own];
}
