import { mapToMediaComment } from '$lib/requests/_internal/mapToMediaComment.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import type { ReactionType } from '$lib/requests/models/ReactionType.ts';
import {
  commentResponse,
  type CommentResponseParams,
} from '$test/beds/request/commentResponse.ts';

type MediaCommentParams = CommentResponseParams & {
  // A kind left out counts 0.
  reactions?: Partial<Record<ReactionType, number>>;
};

export function mediaComment(
  { reactions = {}, ...params }: MediaCommentParams,
): MediaComment {
  return mapToMediaComment({
    ...commentResponse(params),
    reactions: { distribution: reactions },
  });
}
