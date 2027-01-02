import type { PageQuery } from '#lib/features/paging/stores/usePagedItems.ts';
import { useInfiniteQuery } from '#lib/features/query/useQuery.ts';
import { LIST_PAGE_SIZE } from '#lib/utils/LIST_PAGE_SIZE.ts';
import { combineLatest, map, type Observable } from 'rxjs';

type UseListEntriesParams<TParams, TEntry> = {
  query: PageQuery<TParams, TEntry>;
  params: TParams;
  // How many items the list holds; for none, no reading comes.
  count: number;
};

// Null once the read failed, undefined while it loads.
type ReadEntries<TEntry> = ReadonlyArray<TEntry> | null | undefined;

function toEntries<TEntry>(
  pages: ReadonlyArray<ReadEntries<TEntry>>,
): ReadEntries<TEntry> {
  if (pages.includes(null)) return null;
  const landed = pages.filter((page) => page !== undefined && page !== null);

  return landed.length < pages.length ? undefined : landed.flat();
}

// Every entry of a list, read at the grid's page size, so the page on screen is not read again.
export function useListEntries<TParams, TEntry>(
  { query, params, count }: UseListEntriesParams<TParams, TEntry>,
): Observable<ReadEntries<TEntry>> {
  const pages = Array.from(
    { length: Math.ceil(count / LIST_PAGE_SIZE) },
    (_, index) =>
      useInfiniteQuery(query({ ...params, page: index + 1 })).pipe(
        map(({ data, isError }): ReadEntries<TEntry> =>
          data?.pages.at(0)?.entries ?? (isError ? null : undefined)
        ),
      ),
  );

  return combineLatest(pages).pipe(map(toEntries));
}
