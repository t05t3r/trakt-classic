import type { CreateQueryOptions } from '#lib/features/query/QueryOptions.ts';
import { server } from '#mocks/server.ts';
import { httpErrorStatus } from '#test/beds/request/httpErrorStatus.ts';
import { mockLoadEvent } from '#test/beds/request/mockLoadEvent.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { http } from 'msw';
import { describe, expect, it } from 'vitest';

type DescribeSummaryRouteProps<T, E> = {
  name: string;
  load: (event: E) => unknown;
  ssr: boolean;
  query: (params: { slug: string }) => CreateQueryOptions<T, Error>;
  url: string;
  mapped: T & { slug: string };
};

export function describeSummaryRoute<T, E>(
  { name, load, ssr, query, url, mapped }: DescribeSummaryRouteProps<T, E>,
): void {
  const { slug } = mapped;
  const runLoad = () => mockLoadEvent({ load, params: { slug } }).run();

  describe(name, () => {
    it('should not render on the server', () => {
      expect(ssr).toBe(false);
    });

    it('should leave the summary in the query cache for the page', async () => {
      const queryClient = await runLoad();

      expect(queryClient.getQueryData(query({ slug }).queryKey))
        .toEqual(mapped);
    });

    it('should raise a 404 for a slug the API does not know', async () => {
      server.use(http.get(url, notFound));

      expect(await httpErrorStatus(runLoad)).toBe(404);
    });
  });
}
