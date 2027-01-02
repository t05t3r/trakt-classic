import type { ApiParams } from '$lib/requests/api.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { describe, expect, it, vi } from 'vitest';

type DescribeWriteRequestProps = {
  name: string;
  request: (
    options: Pick<ApiParams, 'onResponse' | 'signal'>,
  ) => Promise<unknown>;
  status: number;
  // As `METHOD /path`.
  sent?: string;
};

export function describeWriteRequest(
  { name, request, status, sent }: DescribeWriteRequestProps,
) {
  describe(name, () => {
    if (sent !== undefined) {
      it('should send one request to its own route', async () => {
        expect(await captureRequests(() => request({}))).toEqual([sent]);
      });
    }

    it('should hand onResponse the final response', async () => {
      const onResponse = vi.fn<(response: Response) => void>();

      await request({ onResponse });

      expect(onResponse.mock.calls.map(([response]) => response.status))
        .toEqual([status]);
    });

    it('should abort the request on its signal', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(request({ signal: controller.signal })).rejects
        .toMatchObject({ name: 'AbortError' });
    });
  });
}
