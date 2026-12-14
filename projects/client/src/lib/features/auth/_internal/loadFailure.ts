import { hasFetchStatus } from '$lib/features/query/hasFetchStatus.ts';
import { distinctUntilChanged, type OperatorFunction, pipe, scan } from 'rxjs';

export type LoadResult = Readonly<{
  isPending: boolean;
  isLoadingError: boolean;
  error: Error | null;
}>;

function isFailure(result: LoadResult): boolean {
  // A 401 reaches the read only once the client holds no token Trakt accepts.
  return result.isLoadingError || hasFetchStatus(result.error, 401);
}

// A refetch with no data resets the read to pending with no error, so the last failure holds.
function nextFailure(last: Error | null, result: LoadResult): Error | null {
  if (result.isPending) return last;
  // A shown failure holds through any later error until a refetch succeeds.
  if (last && result.error) return result.error;

  return isFailure(result) ? result.error : null;
}

// The error of a read that never loaded or got a 401, held until a refetch succeeds; other refetch errors over loaded data are none.
export function loadFailure(): OperatorFunction<LoadResult, Error | null> {
  return pipe(
    scan(nextFailure, null),
    distinctUntilChanged(),
  );
}
