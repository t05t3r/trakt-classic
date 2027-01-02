import { isNarrowed } from '$lib/features/paging/isNarrowed.ts';
import {
  type PagedCard,
  usePagedItems,
  type UsePagedItemsParams,
} from '$lib/features/paging/stores/usePagedItems.ts';
import {
  type KeyedEntry,
  useWholeItems,
  type UseWholeItemsParams,
  type WholeItems,
} from '$lib/features/paging/stores/useWholeItems.ts';
import { useSnapshotStatus } from '$lib/features/query/useSnapshot.ts';
import { MAX_PAGE_LIMIT } from '$lib/requests/MAX_PAGE_LIMIT.ts';
import { FIRST_PAGE } from '$lib/utils/FIRST_PAGE.ts';

export type FilteredItems<E, C extends PagedCard> =
  & Pick<WholeItems<E, C>, 'reading'>
  // Undefined for a page read alone.
  & { whole: WholeItems<E, C>['whole'] | undefined };

export type UseFilteredItemsParams<
  E extends KeyedEntry,
  P,
  C extends PagedCard,
> =
  & Omit<UseWholeItemsParams<E, C>, 'items'>
  // The query takes a `limit`, which a whole read sets over any in `params`.
  & Pick<UsePagedItemsParams<E, P, C>, 'query' | 'params' | 'countRead'>;

// The API filters by neither, so a term or a Hide reads the whole list to page what it leaves.
export function useFilteredItems<E extends KeyedEntry, P, C extends PagedCard>(
  { query, params, countRead, matches, term, hidden, ...view }:
    UseFilteredItemsParams<E, P, C>,
): FilteredItems<E, C> {
  if (!isNarrowed({ term, hidden })) {
    return {
      reading: usePagedItems({ ...view, query, params, countRead }),
      whole: undefined,
    };
  }

  // A cache entry of its own: on a page's, a write would wait for this read after it is gone.
  const read = query({ ...params, limit: MAX_PAGE_LIMIT, page: FIRST_PAGE });

  return useWholeItems({
    ...view,
    items: useSnapshotStatus(read, { select: (entries) => entries }),
    matches,
    term,
    hidden,
  });
}
