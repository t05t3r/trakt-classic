import type { ApiParams } from '$lib/requests/api.ts';
import type { MediaComment } from '$lib/requests/models/MediaComment.ts';
import { EpisodeSiloCommentReplyMappedMock } from '$mocks/data/summary/episodes/silo/mapped/EpisodeSiloCommentReplyMappedMock.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { describeWriteRequest } from '$test/beds/request/describeWriteRequest.ts';
import { recordBodies } from '$test/beds/request/recordBodies.ts';
import { HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';

type DescribeCommentWriteRequestProps = {
  name: string;
  request: (
    options?: Pick<ApiParams, 'onResponse' | 'signal'>,
  ) => Promise<MediaComment>;
  method: 'post' | 'put';
  url: string;
  status: number;
  // As `METHOD /path`.
  sent: string;
  // What `request` is given to send.
  body: unknown;
};

export function describeCommentWriteRequest(
  { name, request, method, url, status, sent, body }:
    DescribeCommentWriteRequestProps,
) {
  describeWriteRequest({ name, request, status });

  describe(name, () => {
    it('should send one request to its own route', async () => {
      expect(await captureRequests(() => request())).toEqual([sent]);
    });

    it('should send its body as it is given', async () => {
      const bodies = recordBodies(url, { method, status });

      await request().catch(() => undefined);

      expect(bodies).toEqual([body]);
    });

    it('should give the comment Trakt answers with', async () => {
      expect(await request()).toEqual(EpisodeSiloCommentReplyMappedMock.at(0));
    });

    it('should reject an answer that is no comment', async () => {
      recordBodies(url, {
        method,
        answer: () => HttpResponse.json({ id: 1 }, { status }),
      });

      await expect(request()).rejects.toThrow();
    });
  });
}
