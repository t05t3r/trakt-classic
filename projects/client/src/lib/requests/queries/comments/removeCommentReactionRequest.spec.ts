import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { describe, expect, it } from 'vitest';
import { removeCommentReactionRequest } from './removeCommentReactionRequest.ts';

describeWriteRequest({
  name: 'removeCommentReactionRequest',
  request: (options) =>
    removeCommentReactionRequest({ id: 1001, type: 'love', ...options }),
  status: 204,
});

describe('removeCommentReactionRequest', () => {
  it('should name the comment and the kind in the path', async () => {
    const requests = await captureRequests(() =>
      removeCommentReactionRequest({ id: 1001, type: 'love' })
    );

    expect(requests).toEqual(['DELETE /comments/1001/reactions/love']);
  });
});
