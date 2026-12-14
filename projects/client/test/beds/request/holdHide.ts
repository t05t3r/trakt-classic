import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { HttpResponse } from 'msw';

// Holds each hide until released, then fails it with `failureStatus` or hands it to the default handler.
export function holdHide(
  url: string,
  failureStatus?: number,
): Readonly<{
  requested: Promise<void>;
  release: () => void;
}> {
  return holdRequest({
    method: 'delete',
    url,
    answer: failureStatus == null
      ? undefined
      : () => new HttpResponse(null, { status: failureStatus }),
  });
}
