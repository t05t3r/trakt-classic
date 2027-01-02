import type { useInvalidator } from '#lib/features/query/useInvalidator.ts';
import { InvalidateAction } from '#lib/requests/models/InvalidateAction.ts';
import { WATCHED_MOVIES_URL } from '#mocks/data/users/WATCHED_MOVIES_URL.ts';
import { WATCHED_SHOWS_URL } from '#mocks/data/users/WATCHED_SHOWS_URL.ts';
import { waitNegativeClaim } from '#test/beds/promise/waitNegativeClaim.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import type { HttpResponseResolver } from 'msw';

const WATCHED_URLS = {
  movie: WATCHED_MOVIES_URL,
  show: WATCHED_SHOWS_URL,
} as const;

type HoldHistoryRefetchParams = {
  // As the `hooks` of a `renderComponent` whose factory returns it.
  invalidate: Promise<ReturnType<typeof useInvalidator>['invalidate']>;
  type: keyof typeof WATCHED_URLS;
  answer?: HttpResponseResolver;
};

// Resolves while the refetch is held, once a render it could cause has had its time.
export async function holdHistoryRefetch({
  invalidate,
  type,
  answer,
}: HoldHistoryRefetchParams): Promise<() => Promise<void>> {
  const refetch = holdRequest({
    method: 'get',
    url: WATCHED_URLS[type],
    answer,
  });
  const invalidation = (await invalidate)(InvalidateAction.MarkAsWatched(type));
  await refetch.requested;
  await waitNegativeClaim();

  return () => {
    refetch.release();
    return invalidation;
  };
}
