import {
  commentResponse,
  type CommentResponseParams,
} from '#test/beds/request/commentResponse.ts';
import { HttpResponse } from 'msw';

// Trakt's answer to a post or a reply it has accepted: the new comment, its
// author without a name, an avatar or a tier.
export const answerNewComment = (params: CommentResponseParams) => () => {
  const comment = commentResponse(params);
  const { ids, username, private: isPrivate, deleted } = comment.user;

  return HttpResponse.json(
    { ...comment, user: { ids, username, private: isPrivate, deleted } },
    { status: 201 },
  );
};
