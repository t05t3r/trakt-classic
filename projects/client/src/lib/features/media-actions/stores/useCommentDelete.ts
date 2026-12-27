import * as m from '$lib/features/i18n/messages.ts';
import { useInvalidator } from '$lib/features/query/useInvalidator.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { TitleAddress } from '$lib/requests/models/TitleAddress.ts';
import { deleteCommentRequest } from '$lib/requests/queries/comments/deleteCommentRequest.ts';
import { mediaCommentsQuery } from '$lib/requests/queries/comments/mediaCommentsQuery.ts';
import { getCommentInvalidations } from '../_internal/getCommentInvalidations.ts';
import { useOptimisticWrite } from '../_internal/useOptimisticWrite.ts';

type DeleteCommentProps = {
  comment: Pick<MediaComment, 'id' | 'parentId'>;
  // The title the comment, or the one it replies to, is on.
  title: TitleAddress;
};

export function useCommentDelete() {
  const { run } = useOptimisticWrite();
  const { markStale } = useInvalidator();

  // Resolves true once Trakt has accepted; useDeletedComments tells what it hides.
  const remove = ({ comment, title }: DeleteCommentProps): Promise<boolean> => {
    // A title's own number and its pages count no reply.
    const isReply = comment.parentId !== 0;
    // Any params do: markStale takes every read of the key's query.
    const { queryKey } = mediaCommentsQuery({
      target: title,
      sort: 'newest',
      language: 'all',
      limit: 1,
    });

    return run({
      keys: [{ action: 'deleteComment', targetKey: `${comment.id}` }],
      value: true,
      task: ({ onResponse, signal }) =>
        deleteCommentRequest({
          id: comment.id,
          signal,
          onResponse: (response) => {
            // Before the card leaves, since that may bring another cached page on screen.
            if (response.ok && !isReply) markStale(queryKey);
            onResponse(response);
          },
        }),
      invalidation: isReply ? [] : getCommentInvalidations(title),
      keepUntil: 'session',
      words: { 409: m.text_comment_delete_blocked },
    });
  };

  return { remove };
}
