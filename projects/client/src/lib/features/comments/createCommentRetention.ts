import {
  type CellRetentionOptions,
  createCellRetention,
} from '$lib/components/menus/createCellRetention.svelte.ts';
import { useDeletedComments } from '$lib/features/media-actions/stores/useDeletedComments.ts';
import { merge, skip } from 'rxjs';
import type { Attachment } from 'svelte/attachments';
import { createSubscriber } from 'svelte/reactivity';
import { replyCounts } from './_internal/replyCounts.ts';

type CommentRetentionOptions = Pick<
  CellRetentionOptions,
  'body' | 'fallback' | 'update'
>;

/**
 * Hands on the focus of a comment card, or of a control in one, that leaves.
 * `update` names what else than a delete changes the caller's cards.
 */
export function createCommentRetention(
  { body, fallback, update }: CommentRetentionOptions,
): Attachment<HTMLElement> {
  const { isDeleted } = useDeletedComments();
  // A deleted reply takes its card away, and the last one's step the replies toggle.
  const trackDeletes = createSubscriber((onDelete) => {
    // Each emits its current value first, which is no change.
    const deletes = merge(
      isDeleted.pipe(skip(1)),
      replyCounts.shownOf$.pipe(skip(1)),
    ).subscribe(onDelete);
    return () => deletes.unsubscribe();
  });

  return createCellRetention({
    // Replies too, so the card after or before one that leaves is the nearest.
    cellSelector: () => '.trakt-comment-card',
    body,
    fallback,
    update: () => {
      trackDeletes();
      update();
    },
  });
}
