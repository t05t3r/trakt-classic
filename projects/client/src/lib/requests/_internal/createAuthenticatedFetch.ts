import { expireSession } from '$lib/features/auth/sessionExpired.ts';
import { RefreshResponseSchema } from '$lib/features/auth/models/RefreshResponseSchema.ts';
import { getToken, setToken } from '$lib/features/auth/token.ts';
import { recordRequest } from '$lib/features/request-stats/requestLog.ts';
import { UrlBuilder } from '$lib/utils/url/UrlBuilder.ts';

async function renewSession(
  baseFetch: typeof fetch,
  rejected: string,
): Promise<string | null> {
  const response = await baseFetch(UrlBuilder.auth.refresh(), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ rejected }),
  });

  if (response.status === 401) {
    setToken(null);
    expireSession();
    return null;
  }

  if (!response.ok) return null;

  const responseToken = RefreshResponseSchema.safeParse(
    await response.json().catch(() => null),
  );
  if (!responseToken.success) return null;
  setToken({ value: responseToken.data.token });
  return responseToken.data.token;
}

export function createAuthenticatedFetch<
  T extends typeof fetch,
>(baseFetch: T): T {
  return (function authenticatedFetch(
    input: Parameters<T>[0],
    init?: Parameters<T>[1],
  ): Promise<Response> {
    const send = (token: string | Nil) => {
      const headers = new Headers(init?.headers || {});

      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }

      // An aborted signal rejects the fetch before anything reaches Trakt.
      const cancelled = init?.signal?.aborted === true;
      const request = baseFetch(
        input,
        {
          ...init,
          headers,
        } as Parameters<T>[1],
      );

      if (cancelled) return request;

      return request.then(
        (response) => {
          recordRequest({ method: init?.method, status: response.status });
          return response;
        },
        (error: unknown) => {
          recordRequest({ method: init?.method });
          throw error;
        },
      );
    };

    const { value: token } = getToken();

    return send(token).then((response) => {
      if (response.status !== 401 || !token) return response;

      return renewSession(baseFetch, token).then((renewed) =>
        renewed == null || renewed === token ? response : send(renewed)
      );
    });
  }) as unknown as T;
}
