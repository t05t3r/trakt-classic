import { COMMENT_URL } from '#mocks/data/comments/COMMENT_URL.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { HttpResponse } from 'msw';

// Holds the delete of any comment until released, then answers it with `status` and no body.
export function holdCommentDelete(
  status = 204,
): ReturnType<typeof holdRequest> {
  return holdRequest({
    method: 'delete',
    url: COMMENT_URL,
    answer: () => new HttpResponse(null, { status }),
  });
}
