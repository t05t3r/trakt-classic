import { defineQuery } from '$lib/features/query/defineQuery.ts';
import { type ApiParams, rawApiFetch } from '$lib/requests/api.ts';
import { toParsedResponse } from '$lib/requests/toParsedResponse.ts';
import { server } from '$mocks/server.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { rateLimited } from '$test/beds/request/rateLimited.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { http, HttpResponse } from 'msw';
import { describe, expect, it, onTestFinished, vi } from 'vitest';
import { z } from 'zod';
import { createQueryClient } from './createQueryClient.ts';

type TestQueryProps = {
  path: string;
  mapper?: () => string;
  refetchOnWindowFocus?: boolean;
};

function testQuery(
  { path, mapper = () => 'value', refetchOnWindowFocus }: TestQueryProps,
) {
  return defineQuery({
    key: `queryErrors${path}`,
    invalidations: [],
    dependencies: [],
    request: async ({ fetch }: ApiParams) =>
      toParsedResponse({
        response: await rawApiFetch({ fetch, path }),
        schema: z.string(),
      }),
    mapper,
    schema: z.string(),
    ttl: null,
    refetchOnWindowFocus,
  })();
}

function runUntilError(query: ReturnType<typeof testQuery>) {
  return runQuery<QueryObserverResult<string, Error>>({
    factory: () => createTestBedQuery(query),
    waitFor: (result) => result.status === 'error',
  });
}

function requestsFor(query: TestQueryProps) {
  return captureRequests(async () => {
    await runUntilError(testQuery(query));
  }, { pathIncludes: query.path });
}

function answerWith(path: string, answer: number | (() => Response)) {
  const calls = { count: 0 };
  server.use(
    http.get(`http://localhost${path}`, () => {
      calls.count += 1;
      return typeof answer === 'number'
        ? new HttpResponse(null, { status: answer })
        : answer();
    }),
  );

  return calls;
}

describe('createQueryClient', () => {
  describe('window focus', () => {
    it('should not refetch a query on window focus by default', () => {
      const options = createQueryClient().defaultQueryOptions(
        testQuery({ path: '/focus/default' }),
      );

      expect(options.refetchOnWindowFocus).toBe(false);
    });

    it('should keep refetchOnWindowFocus true for a query that asks for it', () => {
      const options = createQueryClient().defaultQueryOptions(
        testQuery({ path: '/focus/opt-in', refetchOnWindowFocus: true }),
      );

      expect(options.refetchOnWindowFocus).toBe(true);
    });
  });

  describe('retries', () => {
    it('should request a 500 four times', async () => {
      answerWith('/query-errors/500', 500);

      const requests = await requestsFor({ path: '/query-errors/500' });

      expect(requests).toHaveLength(4);
    });

    it('should request a 404 once', async () => {
      answerWith('/query-errors/404', 404);

      const requests = await requestsFor({ path: '/query-errors/404' });

      expect(requests).toHaveLength(1);
    });

    it.each([
      { name: 'no Retry-After', retryAfter: undefined },
      { name: 'a Retry-After of 30 s', retryAfter: 30 },
      { name: 'a Retry-After above 30 s', retryAfter: 31 },
    ])('should request a 429 with $name once', async ({ retryAfter }) => {
      const path = `/query-errors/429-${retryAfter}`;
      answerWith(path, rateLimited(retryAfter));

      const requests = await requestsFor({ path });

      expect(requests).toHaveLength(1);
    });

    it("should request a 500 again after TanStack's first back-off", async () => {
      vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
      onTestFinished(() => {
        vi.useRealTimers();
      });
      const calls = answerWith('/query-errors/back-off', 500);
      const settled = createQueryClient()
        .query(testQuery({ path: '/query-errors/back-off' }))
        .catch(() => undefined);

      await vi.advanceTimersByTimeAsync(999);
      expect(calls.count).toBe(1);

      await vi.advanceTimersByTimeAsync(1);
      expect(calls.count).toBe(2);
      await vi.runAllTimersAsync();
      await settled;
    });

    it('should request a network failure four times', async () => {
      server.use(
        http.get(
          'http://localhost/query-errors/network',
          () => HttpResponse.error(),
        ),
      );

      const requests = await requestsFor({ path: '/query-errors/network' });

      expect(requests).toHaveLength(4);
    });

    it('should request once when the mapper throws a TypeError', async () => {
      server.use(
        http.get(
          'http://localhost/query-errors/mapper',
          () => HttpResponse.json('value'),
        ),
      );

      const requests = await requestsFor({
        path: '/query-errors/mapper',
        mapper: () => {
          throw new TypeError('mapper bug');
        },
      });

      expect(requests).toHaveLength(1);
    });
  });
});
