import type { OwnCommentReaction } from '$lib/features/auth/queries/currentUserCommentReactionsQuery.ts';
import { OWN_COMMENT_REACTIONS_URL } from '$mocks/data/users/OWN_COMMENT_REACTIONS_URL.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';

// Each `id` is a comment's; a comment left out has no reaction of the viewer's.
export function serveOwnReactions(
  reactions: ReadonlyArray<OwnCommentReaction>,
): void {
  servePaged({
    url: OWN_COMMENT_REACTIONS_URL,
    body: reactions.map(({ id, type }) => ({
      reacted_at: '2025-03-04T18:20:00.000Z',
      reaction: { type },
      type: 'comment',
      comment: { id },
    })),
  });
}
