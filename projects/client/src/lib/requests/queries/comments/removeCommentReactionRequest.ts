import { api, type ApiParams } from '$lib/requests/api.ts';
import type { ReactionType } from '$lib/requests/models/ReactionType.ts';

type RemoveCommentReactionParams =
  & { id: number; type: ReactionType }
  & ApiParams;

export function removeCommentReactionRequest({
  fetch,
  id,
  type,
  onResponse,
  signal,
}: RemoveCommentReactionParams): Promise<void> {
  return api({ fetch, onResponse, signal })
    .comments.reactions.remove({
      params: {
        id: `${id}`,
        reaction_type: type,
      },
    })
    .then(() => undefined);
}
