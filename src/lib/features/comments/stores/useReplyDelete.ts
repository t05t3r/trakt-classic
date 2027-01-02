import { useCommentDelete } from '$lib/features/media-actions/stores/useCommentDelete.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { replyCounts } from '../_internal/replyCounts.ts';

type RemoveReply = ReturnType<typeof useCommentDelete>['remove'];

/** Deletes a reply of `parent`, whose replies figure steps down once Trakt has accepted. */
export function useReplyDelete(
  parent: () => Pick<MediaComment, 'id' | 'replyCount'>,
): { remove: RemoveReply } {
  const { remove } = useCommentDelete();

  return {
    remove: async (reply) => {
      // Read at the press: by the answer the page may show another comment, or a newer count.
      const { id, replyCount } = parent();
      const isRemoved = await remove(reply);
      if (!isRemoved) return false;

      replyCounts.step([{ key: id, read: replyCount, by: -1 }]);
      return true;
    },
  };
}
