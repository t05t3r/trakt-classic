import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { useQuery } from '$lib/features/query/useQuery.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { readSettled } from '$test/beds/store/readSettled.ts';
import { renderReads } from '$test/beds/store/renderReads.ts';
import { combineLatest, map } from 'rxjs';
import { describe, expect, it } from 'vitest';

type DescribeDisabledQueryProps<T> = {
  query: (enabled?: boolean) => CreateQueryOptions<T, Error>;
  pathIncludes: string;
  mapped: T;
};

export function describeDisabledQuery<T>(
  { query, pathIncludes, mapped }: DescribeDisabledQueryProps<T>,
) {
  const readData = (enabled?: boolean) =>
    useQuery(query(enabled)).pipe(map(({ data }) => data));

  describe('disabled', () => {
    it('should send no request', async () => {
      const requests = await captureRequests(async () => {
        const { waitForLateRequests } = await renderReads(() =>
          readData(false)
        );
        await waitForLateRequests();
      }, { pathIncludes });

      expect(requests).toEqual([]);
    });

    it('should read nothing while the entry is uncached', async () => {
      expect(await readSettled(() => readData(false))).toBeUndefined();
    });

    it('should read the entry an enabled read cached', async () => {
      const read = await readSettled(() =>
        combineLatest([readData(), readData(false)]).pipe(
          map(([, disabled]) => disabled),
        )
      );

      expect(read).toEqual(mapped);
    });
  });
}
