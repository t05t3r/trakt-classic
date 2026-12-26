import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { TitleEntry } from '$lib/requests/models/TitleEntry.ts';

export type CommentPageProps = {
  // The title the comment is on.
  entry: TitleEntry;
  // The one on top of the thread, whichever of its comments the address points at.
  comment: MediaComment;
  // The id of the comment the page's address points at.
  currentId: number;
};
