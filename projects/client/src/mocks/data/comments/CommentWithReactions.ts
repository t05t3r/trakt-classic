import type { CommentResponse, ReactionsSummaryResponse } from '@trakt/api';

// The SDK types a comment without the `reactions` the API adds on request.
export type CommentWithReactions = CommentResponse & {
  reactions: ReactionsSummaryResponse;
};
