import type { CreateQueryOptions } from '$lib/features/query/QueryOptions.ts';
import { useTaggedQuery } from '$lib/features/query/useTaggedQuery.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import type { QueryObserverResult } from '@tanstack/query-core';
import { map, type Observable } from 'rxjs';

// One query that follows its params. The function answers what the query read for the params it is given,
// so undefined while the query still holds what the params before them left.
export function useReadFor<P extends object, T>(
  params$: Observable<P>,
  toQuery: (params: P) => CreateQueryOptions<T, Error>,
): (params: P) => Observable<QueryObserverResult<T> | undefined> {
  const tagged = useTaggedQuery(params$, toQuery);

  return (params) =>
    tagged.pipe(
      map(({ read, result }) =>
        isShallowEqual(read, params) ? result : undefined
      ),
    );
}
