import { setToken } from '$lib/features/auth/token.ts';
import { server } from '$mocks/server.ts';
import { http, HttpResponse } from 'msw';
import { onTestFinished } from 'vitest';

type ServeRejectedTokenParams = {
  method: 'get' | 'post';
  url: string;
  refresh: () => Response;
};

// The request rejects every token, so only its one renewal decides the answer.
export function serveRejectedToken(
  { method, url, refresh }: ServeRejectedTokenParams,
): void {
  setToken({ value: 'rejected' });
  onTestFinished(() => setToken(null));
  server.use(
    http[method](url, () => new HttpResponse(null, { status: 401 })),
    http.post('*/auth/refresh', refresh),
  );
}
