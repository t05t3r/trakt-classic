import { runQuery } from '$test/beds/query/runQuery.ts';
import type { Observable } from 'rxjs';

export function readFetchedResult<R extends { readonly isFetched: boolean }>(
  factory: () => Observable<R>,
) {
  return runQuery({ factory, waitFor: ({ isFetched }) => isFetched });
}
