import { useListLike } from '$lib/features/media-actions/stores/useListLike.ts';
import type { MediaListSummary } from '$lib/requests/models/MediaListSummary.ts';
import { renderOwnMark } from './_internal/renderOwnMark.ts';

// Resolves once the liked Lists read has settled, known or failed; `readCount` moves the read count.
export async function renderListLike(
  list: Pick<MediaListSummary, 'id' | 'likeCount'>,
  count = list.likeCount,
) {
  const { rendered, read } = await renderOwnMark({
    store: (likeCount) => useListLike({ id: list.id, likeCount }),
    mark: ({ isLiked }) => isLiked,
    first: count,
  });

  return { ...rendered, readCount: read };
}
