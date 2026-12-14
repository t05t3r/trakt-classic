import type { ApiParams } from '$lib/requests/api.ts';
import { describe, expect, it, vi } from 'vitest';

type DescribeWriteRequestProps = {
  name: string;
  request: (
    options: Pick<ApiParams, 'onResponse' | 'signal'>,
  ) => Promise<unknown>;
  status: number;
};

export function describeWriteRequest(
  { name, request, status }: DescribeWriteRequestProps,
) {
  describe(name, () => {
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
