import { useQuery } from '$lib/features/query/useQuery.ts';
import { toPaginatedMeta } from '$lib/requests/models/toPaginatedMeta.ts';
import type { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { TITLE_LISTS_PAGE_SIZE } from './TITLE_LISTS_PAGE_SIZE.ts';
import type { ToListsQuery } from './ToListsQuery.ts';

// Read as the All page reads its first page, so that page finds it cached.
export function useListsCount(
  toQuery: ToListsQuery,
): Observable<number | undefined> {
  return useQuery(toQuery({ type: 'all', limit: TITLE_LISTS_PAGE_SIZE })).pipe(
    map(({ data }) => toPaginatedMeta(data?.page)?.itemCount),
  );
}
