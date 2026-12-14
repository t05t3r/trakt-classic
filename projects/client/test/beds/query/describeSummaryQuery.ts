import { setToken } from '$lib/features/auth/token.ts';
import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { server } from '$mocks/server.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { http, HttpResponse, type JsonBodyType } from 'msw';
import { describe, expect, it, onTestFinished } from 'vitest';

type DescribeSummaryQueryProps<T> = {
  name: string;
  subject: string;
  query: () => CreateQueryOptions<T, Error>;
  url: string;
  response: JsonBodyType;
  mapped: T;
};

export function describeSummaryQuery<T>({
  name,
  subject,
  query,
  url,
  response,
  mapped,
}: DescribeSummaryQueryProps<T>) {
  describe(name, () => {
    it(`should query the summary of ${subject}`, async () => {
      expect(await readFetchedData(query())).toEqual(mapped);
    });

    it('should ask for the full summary with images', async () => {
      const searches = recordSearches(url, response);

      await readFetchedData(query());

      expect(searches.map((search) => search.get('extended'))).toEqual([
        'full,images',
      ]);
    });

    it("should send the signed-in user's Bearer token", async () => {
      setToken({ value: 'signed-in' });
      onTestFinished(() => setToken(null));
      const authorization: Array<string | null> = [];
      server.use(
        http.get(url, ({ request }) => {
          authorization.push(request.headers.get('authorization'));
          return HttpResponse.json(response);
        }),
      );

      await readFetchedData(query());

      expect(authorization).toEqual(['Bearer signed-in']);
    });
  });
}
