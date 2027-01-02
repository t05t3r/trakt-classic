import { fetchPageQuery } from '$lib/features/query/fetchPageQuery.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { commentItemQuery } from '$lib/requests/queries/comments/commentItemQuery.ts';
import { commentQuery } from '$lib/requests/queries/comments/commentQuery.ts';
import type { PageLoad } from './$types';

// The reads carry the viewer's token, which the server never holds.
export const ssr = false;

export const load: PageLoad = async ({ parent, params, fetch }) => {
  const { queryClient } = await parent();
  const currentId = Number(params.id);

  // A reply opens the whole thread, from the comment on top.
  const readTop = async (id: number): Promise<MediaComment> => {
    const comment = await fetchPageQuery({
      queryClient,
      query: commentQuery({ id, fetch }),
    });

    return comment.parentId === 0 ? comment : readTop(comment.parentId);
  };

  const [comment, entry] = await Promise.all([
    readTop(currentId),
    fetchPageQuery({
      queryClient,
      query: commentItemQuery({ id: currentId, fetch }),
    }),
  ]);

  return { comment, entry, currentId };
};
