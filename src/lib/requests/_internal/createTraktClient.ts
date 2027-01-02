import type { TraktApi } from '@trakt/api';
import { TRAKT_ENDPOINTS } from './TRAKT_ENDPOINTS.ts';

type Values = Record<string, unknown>;
type RouteArgs = { params?: Values; query?: Values; body?: unknown };

type Send = (
  path: string,
  init: { method: string; body?: string },
) => Promise<Response>;

type EndpointNode = string | { readonly [key: string]: EndpointNode };

// The SDK's client, cut down to the endpoints of the table.
type ClientOf<TTable, TSdk> = {
  readonly [K in keyof TTable & keyof TSdk]: TTable[K] extends string ? TSdk[K]
    : ClientOf<TTable[K], TSdk[K]>;
};

type TraktClient = ClientOf<typeof TRAKT_ENDPOINTS, TraktApi>;

// A param left out takes its segment with it, as the country of a movie's releases.
const toPath = (template: string, params: Values) =>
  template.replace(
    /\/:(\w+)/g,
    (_, name: string) => params[name] == null ? '' : `/${params[name]}`,
  );

// Not `URLSearchParams`, which writes a space as `+`.
function toSearch(query: Values) {
  const pairs = Object.entries(query)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) =>
      `${encodeURIComponent(key)}=${encodeURIComponent(`${value}`)}`
    );

  return pairs.length > 0 ? `?${pairs.join('&')}` : '';
}

async function readBody(response: Response): Promise<unknown> {
  if (!response.headers.get('content-type')?.includes('json')) return undefined;

  const text = await response.text();
  return text ? JSON.parse(text) : undefined;
}

function toRoute(endpoint: string, send: Send) {
  const [method = '', template = ''] = endpoint.split(' ');

  return async ({ params = {}, query = {}, body }: RouteArgs = {}) => {
    const response = await send(
      `${toPath(template, params)}${toSearch(query)}`,
      { method, body: JSON.stringify(body) },
    );

    return {
      status: response.status,
      headers: response.headers,
      body: await readBody(response),
    };
  };
}

function toClient(node: EndpointNode, send: Send): unknown {
  if (typeof node === 'string') return toRoute(node, send);

  return Object.fromEntries(
    Object.entries(node).map(([key, child]) => [key, toClient(child, send)]),
  );
}

export const createTraktClient = (send: Send) =>
  toClient(TRAKT_ENDPOINTS, send) as TraktClient;
