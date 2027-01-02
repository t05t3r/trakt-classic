import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { Observable } from 'rxjs';
import { writtenComments } from '../_internal/writtenComments.ts';

/** The viewer's edits: the latest version of a comment that was read, and whether one is on its way. */
export function useCommentEdits(): {
  latestOf: Observable<(read: MediaComment) => MediaComment>;
  isSending: Observable<(id: number) => boolean>;
} {
  return {
    latestOf: writtenComments.latestOf$,
    isSending: writtenComments.isEditSending$,
  };
}
