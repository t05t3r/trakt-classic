import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { RATE_LIMITED } from '$lib/utils/requests/RATE_LIMITED.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { hasFetchStatus } from '../hasFetchStatus.ts';

type ReadStatusParams<U> = {
  data: U | undefined;
  result: Pick<QueryObserverResult<unknown>, 'status' | 'error' | 'refetch'>;
  isEmpty?: (data: U) => boolean;
};

export function readStatus<U>(
  { data, result, isEmpty }: ReadStatusParams<U>,
): SectionStatus<U> {
  // A failed refetch keeps the data it had, so the data wins over the error.
  if (data !== undefined) {
    return isEmpty?.(data) ? { kind: 'empty' } : { kind: 'ready', data };
  }

  if (result.status === 'error') {
    return {
      kind: 'error',
      retry: () => void result.refetch(),
      isRateLimited: hasFetchStatus(result.error, RATE_LIMITED),
    };
  }

  return LOADING_STATUS;
}
