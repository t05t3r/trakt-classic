import { HttpResponse } from 'msw';

// A 429, with Retry-After in seconds when given, which only the Write Queue reads.
export function rateLimited(retryAfter?: number): () => Response {
  const headers: Record<string, string> = retryAfter === undefined
    ? {}
    : { 'Retry-After': `${retryAfter}` };

  return () => new HttpResponse(null, { status: 429, headers });
}
