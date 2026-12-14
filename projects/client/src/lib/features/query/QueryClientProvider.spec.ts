import { server } from '$mocks/server.ts';
import { setVisibility } from '$test/beds/environment/setVisibility.ts';
import { setNetwork } from '$test/beds/network/setNetwork.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { probeQuery } from '$test/beds/query/probeQuery.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';

const PATH = '/query-client/resumable';

const resumableQuery = probeQuery({
  key: 'queryClientResumable',
  path: PATH,
  ttl: null,
  invalidations: [],
});

function serveStatuses(
  statuses: number[],
  onServe?: (status: number) => void,
) {
  server.use(
    http.get(`http://localhost${PATH}`, () => {
      const status = statuses.shift() ?? 500;
      onServe?.(status);
      return HttpResponse.json('resumed', { status });
    }),
  );
}

function observeUntilPaused() {
  const results: QueryObserverResult<string, Error>[] = [];
  const paused = runQuery<QueryObserverResult<string, Error>>({
    factory: () => createTestBedQuery(resumableQuery()),
    waitFor: (result) => {
      results.push(result);
      return result.fetchStatus === 'paused';
    },
  });

  return { paused, latest: () => results.at(-1) };
}

describe('QueryClientProvider', () => {
  afterEach(() => {
    setNetwork('online');
  });

  it.each([
    [
      'in a hidden tab once the tab is visible',
      (statuses: number[]) => {
        serveStatuses(statuses);
        setVisibility('hidden');
      },
      () => setVisibility('visible'),
    ],
    [
      'offline once the browser is online',
      (statuses: number[]) =>
        serveStatuses(statuses, (status) => {
          if (status === 500) setNetwork('offline');
        }),
      () => setNetwork('online'),
    ],
  ])(
    'should resume a retry paused %s',
    async (_, serve, resume) => {
      const statuses = [500, 200];
      serve(statuses);

      const { paused, latest } = observeUntilPaused();
      await paused;
      expect(statuses).toEqual([200]);

      resume();

      await vi.waitFor(() => expect(latest()?.data).toBe('resumed'));
      expect(latest()?.fetchStatus).toBe('idle');
      expect(statuses).toEqual([]);
    },
  );
});
