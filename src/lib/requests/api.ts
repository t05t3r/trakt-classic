import { createAuthenticatedFetch } from '#lib/requests/_internal/createAuthenticatedFetch.ts';
import { createTraktClient } from '#lib/requests/_internal/createTraktClient.ts';
import { PUBLIC_TRAKT_CLIENT_ID } from '$app/env/public';
import { ClientEnvironment } from '#lib/requests/ClientEnvironment.ts';
import { IS_PREVIEW } from '#lib/utils/IS_PREVIEW.ts';

type RawApiFetchParams = {
  environment?: string;
  fetch?: typeof fetch;
  path: string;
  init?: Omit<RequestInit, 'headers'> & { headers?: Record<string, string> };
};

export type ApiParams = {
  environment?: string;
  fetch?: typeof fetch;
  onResponse?: (response: Response) => void;
  signal?: AbortSignal;
};

const IS_DEV = TRAKT_MODE.startsWith('development');
const IS_TEST = TRAKT_MODE.startsWith('test');

const TRAKT_HEADERS = {
  'trakt-api-version': '2',
  'trakt-api-key': PUBLIC_TRAKT_CLIENT_ID,
};

const ENV = ((): string => {
  if (IS_DEV || IS_PREVIEW) {
    return ClientEnvironment.development;
  }

  if (IS_TEST) {
    return ClientEnvironment.test;
  }

  return TRAKT_TARGET_ENVIRONMENT;
})();

function tapResponse(
  baseFetch: typeof fetch,
  onResponse: ApiParams['onResponse'],
): typeof fetch {
  if (!onResponse) return baseFetch;

  return (input, init) =>
    baseFetch(input, init).then((response) => {
      onResponse(response);
      return response;
    });
}

function withSignal(
  baseFetch: typeof fetch,
  signal: ApiParams['signal'],
): typeof fetch {
  if (!signal) return baseFetch;

  return (input, init) => baseFetch(input, { ...init, signal });
}

export const api = ({
  environment = ENV,
  fetch = globalThis.fetch,
  onResponse,
  signal,
}: ApiParams = {}) => {
  // Applied outside the authenticated fetch so it never aborts a refresh.
  const send = tapResponse(
    withSignal(createAuthenticatedFetch(fetch), signal),
    onResponse,
  );

  return createTraktClient((path, init) =>
    send(`${environment}${path}`, {
      ...init,
      headers: { ...TRAKT_HEADERS, 'content-type': 'application/json' },
    })
  );
};

export const rawApiFetch = ({
  environment = ENV,
  fetch = globalThis.fetch,
  path,
  init,
}: RawApiFetchParams) => {
  const { headers: additionalHeaders, ...restInit } = init ?? {};
  return createAuthenticatedFetch(fetch)(`${environment}${path}`, {
    ...restInit,
    headers: { ...TRAKT_HEADERS, ...additionalHeaders },
  });
};
