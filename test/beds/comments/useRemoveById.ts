import { useReplyDelete } from '#lib/features/comments/stores/useReplyDelete.ts';
import { useCommentDelete } from '#lib/features/media-actions/stores/useCommentDelete.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import type { TitleAddress } from '#lib/requests/models/TitleAddress.ts';
import { HERETIC_ADDRESS } from '#mocks/data/movies/HERETIC_ADDRESS.ts';

type RemoveByIdParams = {
  title?: TitleAddress;
  // The comment whose replies it deletes, as its thread does; left out, it deletes top comments.
  parent?: () => Pick<MediaComment, 'id' | 'replyCount'>;
};

export function useRemoveById(
  { title = HERETIC_ADDRESS, parent }: RemoveByIdParams = {},
): (id: number) => Promise<boolean> {
  const { remove } = parent ? useReplyDelete(parent) : useCommentDelete();

  return (id) =>
    remove({ comment: { id, parentId: parent?.().id ?? 0 }, title });
}
