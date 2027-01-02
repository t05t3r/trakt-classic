import { useCommentReaction } from '#lib/features/media-actions/stores/useCommentReaction.ts';
import type { MediaComment } from '#lib/requests/models/MediaComment.ts';
import { renderOwnMark } from './_internal/renderOwnMark.ts';

// Resolves once the own reactions read has settled, known or failed; `readCounts` moves the read counts.
export async function renderCommentReaction(
  { id, reactions }: Pick<MediaComment, 'id' | 'reactions'>,
) {
  const { rendered, read } = await renderOwnMark({
    store: (counts) => useCommentReaction({ id, counts }),
    mark: ({ reaction }) => reaction,
    first: reactions,
  });

  return { ...rendered, readCounts: read };
}
