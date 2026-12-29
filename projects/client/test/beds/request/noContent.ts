import { HttpResponse } from 'msw';

export function noContent(): Response {
  return new HttpResponse(null, { status: 204 });
}
