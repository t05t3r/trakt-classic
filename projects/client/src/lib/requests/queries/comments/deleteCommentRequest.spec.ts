import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { describe, expect, it } from 'vitest';
import { deleteCommentRequest } from './deleteCommentRequest.ts';

describeWriteRequest({
  name: 'deleteCommentRequest',
  request: (options) => deleteCommentRequest({ id: 1001, ...options }),
  status: 204,
});

describe('deleteCommentRequest', () => {
  it('should name the comment in the path', async () => {
    const requests = await captureRequests(() =>
      deleteCommentRequest({ id: 1001 })
    );

    expect(requests).toEqual(['DELETE /comments/1001/']);
  });
});
