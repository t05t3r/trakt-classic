import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import {
  isWatchedInHistory,
  type WatchedInHistoryTarget,
} from '$lib/features/media-actions/isWatchedInHistory.ts';
import type { PageQuery } from '$lib/features/paging/stores/usePagedItems.ts';
import { useInfiniteQuery } from '$lib/features/query/useQuery.ts';
import { LIST_PAGE_SIZE } from '$lib/utils/LIST_PAGE_SIZE.ts';
import { flooredPercent } from '$lib/utils/number/flooredPercent.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
  of,
} from 'rxjs';

export type WatchedPercentage = {
  watched: number;
  count: number;
  percentage: number;
};

type WatchedPercentageParams<TParams, TEntry> = {
  query: PageQuery<TParams, TEntry>;
  params: TParams;
  count: number;
  toTarget: (entry: TEntry) => WatchedInHistoryTarget;
};

// A page's entries, null once its read failed.
type PageEntries<TEntry> = ReadonlyArray<TEntry> | null | undefined;

type ReadingParams<TEntry> = {
  history: UserHistory | null;
  isHistoryFailed: boolean;
  pages: ReadonlyArray<PageEntries<TEntry>>;
  count: number;
  toTarget: (entry: TEntry) => WatchedInHistoryTarget;
};

// Undefined while a part loads; null once one failed.
function toReading<TEntry>(
  { history, isHistoryFailed, pages, count, toTarget }: ReadingParams<TEntry>,
): WatchedPercentage | null | undefined {
  if (isHistoryFailed || pages.includes(null)) return null;
  if (!history) return undefined;
  const landed = pages.filter((page) => page !== undefined && page !== null);
  if (landed.length < pages.length) return undefined;

  const watched =
    landed.flat().filter((entry) =>
      isWatchedInHistory({ target: toTarget(entry), history })
    ).length;

  return {
    watched,
    count,
    percentage: flooredPercent({ value: watched, total: count }),
  };
}

export function useWatchedPercentage<TParams, TEntry>(
  { query, params, count, toTarget }: WatchedPercentageParams<TParams, TEntry>,
): Observable<WatchedPercentage | null | undefined> {
  // combineLatest over no pages would complete without a reading.
  if (count === 0) return of({ watched: 0, count: 0, percentage: 0 });

  const pages = Array.from(
    { length: Math.ceil(count / LIST_PAGE_SIZE) },
    (_, index) =>
      useInfiniteQuery(query({ ...params, page: index + 1 })).pipe(
        map(({ data, isError }): PageEntries<TEntry> =>
          data?.pages.at(0)?.entries ?? (isError ? null : undefined)
        ),
      ),
  );
  const { history, historyStatus } = useUser();

  return combineLatest([history, historyStatus, combineLatest(pages)]).pipe(
    map(([$history, { kind }, entries]) =>
      toReading({
        history: $history,
        isHistoryFailed: kind === 'error',
        pages: entries,
        count,
        toTarget,
      })
    ),
    // The count is fixed for the store's life, so the watched count tells readings apart.
    distinctUntilChanged(Object.is, (reading) => reading?.watched ?? reading),
    multicast(),
  );
}
