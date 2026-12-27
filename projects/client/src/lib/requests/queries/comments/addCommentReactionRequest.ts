import { api, type ApiParams } from '$lib/requests/api.ts';
import type { ReactionType } from '$lib/requests/models/ReactionType.ts';

type AddCommentReactionParams = { id: number; type: ReactionType } & ApiParams;

export function addCommentReactionRequest({
  fetch,
  id,
  type,
  onResponse,
  signal,
}: AddCommentReactionParams): Promise<void> {
  return api({ fetch, onResponse, signal })
    .comments.reactions.add({
      params: {
        id: `${id}`,
        reaction_type: type,
      },
    })
    .then(() => undefined);
}
