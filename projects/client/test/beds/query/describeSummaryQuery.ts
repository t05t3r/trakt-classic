import { setToken } from '$lib/features/auth/token.ts';
import { server } from '$mocks/server.ts';
import {
  describeExtendedQuery,
  type DescribeExtendedQueryProps,
} from '$test/beds/query/describeExtendedQuery.ts';
import { readFetchedData } from '$test/beds/query/readFetchedData.ts';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, onTestFinished } from 'vitest';

export function describeSummaryQuery<T>(
  props: Omit<DescribeExtendedQueryProps<T>, 'extended'>,
) {
  const { name, subject, query, url, response } = props;

  describeExtendedQuery({
    ...props,
    subject: `the summary of ${subject}`,
    extended: 'full,images',
  });

  describe(name, () => {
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
