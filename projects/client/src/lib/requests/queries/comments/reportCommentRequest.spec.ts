import { COMMENT_REPORT_URL } from '$mocks/data/comments/COMMENT_REPORT_URL.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { recordBodies } from '$test/beds/request/recordBodies.ts';
import { describe, expect, it } from 'vitest';
import { reportCommentRequest } from './reportCommentRequest.ts';

const SPAM = { reason: 'spam', message: 'It sells shoes.' } as const;

describeWriteRequest({
  name: 'reportCommentRequest',
  request: (options) =>
    reportCommentRequest({ id: 1001, body: SPAM, ...options }),
  status: 201,
});

describe('reportCommentRequest', () => {
  it('should name the comment in the path', async () => {
    const requests = await captureRequests(() =>
      reportCommentRequest({ id: 1001, body: SPAM })
    );

    expect(requests).toEqual(['POST /comments/1001/report']);
  });

  it.each([
    { name: 'the reason and the message', body: SPAM },
    { name: 'the reason alone', body: { reason: 'language' } as const },
  ])('should send $name', async ({ body }) => {
    const bodies = recordBodies(COMMENT_REPORT_URL, { status: 201 });

    await reportCommentRequest({ id: 1001, body });

    expect(bodies).toEqual([body]);
  });
});
