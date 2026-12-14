import { sessionExpired } from '$lib/features/auth/sessionExpired.ts';
import { getToken, setToken } from '$lib/features/auth/token.ts';
import { requestStats } from '$lib/features/request-stats/requestLog.ts';
import { RefreshResponseMock } from '$mocks/data/auth/response/RefreshResponseMock.ts';
import { server } from '$mocks/server.ts';
import { toRequestLabel } from '$mocks/toRequestLabel.ts';
import { importWithBrowser } from '$test/beds/environment/importWithBrowser.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { serveRejectedToken } from '$test/beds/request/serveRejectedToken.ts';
import { http, HttpResponse } from 'msw';
import { firstValueFrom } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAuthenticatedFetch } from './createAuthenticatedFetch.ts';

describe('createAuthenticatedFetch', () => {
  afterEach(() => setToken(null));

  it('should attach the current bearer', async () => {
    setToken({ value: 'token' });
    const authorizations: Array<string | null> = [];
    server.use(http.get('http://localhost/authenticated', ({ request }) => {
      authorizations.push(request.headers.get('Authorization'));
      return new HttpResponse(null, { status: 200 });
    }));

    await createAuthenticatedFetch(fetch)('http://localhost/authenticated');

    expect(authorizations).toEqual(['Bearer token']);
  });

  it('should retry one rejected request with the refreshed bearer', async () => {
    setToken({ value: 'rejected' });
    const authorizations: Array<string | null> = [];
    server.use(
      http.get('http://localhost/retry-authenticated', ({ request }) => {
        const authorization = request.headers.get('Authorization');
        authorizations.push(authorization);
        return authorization === 'Bearer rejected'
          ? new HttpResponse(null, { status: 401 })
          : new HttpResponse(null, { status: 200 });
      }),
      http.post('*/auth/refresh', () => HttpResponse.json(RefreshResponseMock)),
    );

    const response = await createAuthenticatedFetch(fetch)(
      'http://localhost/retry-authenticated',
    );

    expect(response.status).toBe(200);
    expect(authorizations).toEqual([
      'Bearer rejected',
      'Bearer fresh-access-token',
    ]);
  });

  it.each([
    {
      name: 'answers 503',
      answer: () => new HttpResponse(null, { status: 503 }),
    },
    {
      name: 'answers another failed status',
      answer: () => new HttpResponse(null, { status: 502 }),
    },
    {
      name: 'response is invalid',
      answer: () => HttpResponse.json({ token: '' }),
    },
    {
      name: 'response is not JSON',
      answer: () => HttpResponse.text('not json'),
    },
  ])(
    'should answer the original 401 and keep the rejected token when the refresh $name',
    async ({ answer }) => {
      serveRejectedToken({
        method: 'get',
        url: 'http://localhost/unavailable-refresh',
        refresh: answer,
      });
      const onExpired = vi.fn();

      const response = await createAuthenticatedFetch(fetch)(
        'http://localhost/unavailable-refresh',
      );
      sessionExpired.subscribe(onExpired).unsubscribe();

      expect(response.status).toBe(401);
      expect(getToken().value).toBe('rejected');
      expect(onExpired).not.toHaveBeenCalled();
    },
  );

  it('should answer the original 401 when the refresh returns the rejected token', async () => {
    serveRejectedToken({
      method: 'get',
      url: 'http://localhost/same-token-refresh',
      refresh: () => HttpResponse.json({ token: 'rejected' }),
    });

    const responses: Response[] = [];

    const requests = await captureRequests(async () => {
      responses.push(
        await createAuthenticatedFetch(fetch)(
          'http://localhost/same-token-refresh',
        ),
      );
    }, { pathIncludes: '/same-token-refresh' });

    expect(responses.map(({ status }) => status)).toEqual([401]);
    expect(requests).toEqual([
      toRequestLabel('GET', 'http://localhost/same-token-refresh'),
    ]);
  });

  it('should reject when the refresh gets no answer', async () => {
    serveRejectedToken({
      method: 'get',
      url: 'http://localhost/unanswered-refresh',
      refresh: () => HttpResponse.error(),
    });

    await expect(
      createAuthenticatedFetch(fetch)('http://localhost/unanswered-refresh'),
    ).rejects.toThrow();
  });

  it('should end the Session when the refresh answers 401', async () => {
    serveRejectedToken({
      method: 'get',
      url: 'http://localhost/revoked-authenticated',
      refresh: () => new HttpResponse(null, { status: 401 }),
    });
    const onExpired = vi.fn();
    const subscription = sessionExpired.subscribe(onExpired);

    try {
      const response = await createAuthenticatedFetch(fetch)(
        'http://localhost/revoked-authenticated',
      );

      expect(response.status).toBe(401);
      expect(onExpired).toHaveBeenCalledOnce();
      expect(getToken().value).toBeNull();
    } finally {
      subscription.unsubscribe();
    }
  });

  it('should send a server-side request without the singleton token or a refresh', async () => {
    const { setServerToken, createServerFetch } = await importWithBrowser({
      browser: false,
      load: async () => ({
        setServerToken: (await import('$lib/features/auth/token.ts')).setToken,
        createServerFetch: (await import('./createAuthenticatedFetch.ts'))
          .createAuthenticatedFetch,
      }),
    });
    setServerToken({ value: 'shared' });
    const authorizations: Array<string | null> = [];
    const onRefresh = vi.fn();
    server.use(
      http.get('http://localhost/server-authenticated', ({ request }) => {
        authorizations.push(request.headers.get('Authorization'));
        return new HttpResponse(null, { status: 401 });
      }),
      http.post('*/auth/refresh', () => {
        onRefresh();
        return HttpResponse.json(RefreshResponseMock);
      }),
    );

    const response = await createServerFetch(fetch)(
      'http://localhost/server-authenticated',
    );

    expect(response.status).toBe(401);
    expect(authorizations).toEqual([null]);
    expect(onRefresh).not.toHaveBeenCalled();
  });

  describe('request log', () => {
    const counts = async () => {
      const { reads, writes, limited } = await firstValueFrom(requestStats);

      return { reads, writes, limited };
    };

    it('should log each request it sends by its method and answer', async () => {
      server.use(
        http.get(
          'http://localhost/logged-read',
          () => new HttpResponse(null, { status: 429 }),
        ),
        http.post(
          'http://localhost/logged-write',
          () => new HttpResponse(null, { status: 201 }),
        ),
      );
      const authenticatedFetch = createAuthenticatedFetch(fetch);

      await authenticatedFetch('http://localhost/logged-read');
      await authenticatedFetch('http://localhost/logged-write', {
        method: 'POST',
      });

      expect(await counts()).toEqual({ reads: 1, writes: 1, limited: 1 });
    });

    it('should log the replay after a renewed Session as a request of its own, and not the refresh', async () => {
      serveRejectedToken({
        method: 'get',
        url: 'http://localhost/logged-replay',
        refresh: () => HttpResponse.json(RefreshResponseMock),
      });

      await createAuthenticatedFetch(fetch)('http://localhost/logged-replay');

      expect(await counts()).toEqual({ reads: 2, writes: 0, limited: 0 });
    });

    it('should log a request that gets no answer by its method, and still reject', async () => {
      server.use(
        http.delete(
          'http://localhost/logged-failure',
          () => HttpResponse.error(),
        ),
      );

      await expect(
        createAuthenticatedFetch(fetch)('http://localhost/logged-failure', {
          method: 'DELETE',
        }),
      ).rejects.toThrow();
      expect(await counts()).toEqual({ reads: 0, writes: 1, limited: 0 });
    });

    it('should not log a request cancelled before it was sent, and still reject', async () => {
      const controller = new AbortController();
      controller.abort();

      await expect(
        createAuthenticatedFetch(fetch)('http://localhost/logged-cancelled', {
          signal: controller.signal,
        }),
      ).rejects.toThrow();
      expect(await counts()).toEqual({ reads: 0, writes: 0, limited: 0 });
    });

    it('should log a request cancelled after it was sent', async () => {
      const { requested } = holdRequest({
        method: 'get',
        url: 'http://localhost/logged-in-flight',
      });
      const controller = new AbortController();

      const sent = createAuthenticatedFetch(fetch)(
        'http://localhost/logged-in-flight',
        { signal: controller.signal },
      );
      await requested;
      controller.abort();

      await expect(sent).rejects.toThrow();
      expect(await counts()).toEqual({ reads: 1, writes: 0, limited: 0 });
    });
  });
});
