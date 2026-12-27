import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { describe, expect, it } from 'vitest';
import { addCommentReactionRequest } from './addCommentReactionRequest.ts';

describeWriteRequest({
  name: 'addCommentReactionRequest',
  request: (options) =>
    addCommentReactionRequest({ id: 1001, type: 'love', ...options }),
  status: 204,
});

describe('addCommentReactionRequest', () => {
  it('should name the comment and the kind in the path', async () => {
    const requests = await captureRequests(() =>
      addCommentReactionRequest({ id: 1001, type: 'love' })
    );

    expect(requests).toEqual(['POST /comments/1001/reactions/love']);
  });
});
