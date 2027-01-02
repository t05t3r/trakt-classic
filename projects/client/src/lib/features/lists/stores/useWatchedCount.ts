import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { countWatched } from '$lib/features/media-actions/countWatched.ts';
import type { WatchedInHistoryTarget } from '$lib/features/media-actions/isWatchedInHistory.ts';
import type { WatchedCount } from '$lib/models/WatchedCount.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
  of,
} from 'rxjs';

type WatchedCountParams<TEntry> = {
  // Every entry counted; undefined while they load, null once their read failed.
  entries: Observable<ReadonlyArray<TEntry> | null | undefined>;
  count: number;
  toTarget: (entry: TEntry) => WatchedInHistoryTarget;
};

type ReadingParams<TEntry> =
  & Pick<WatchedCountParams<TEntry>, 'count' | 'toTarget'>
  & {
    history: UserHistory | null;
    isHistoryFailed: boolean;
    entries: ReadonlyArray<TEntry> | null | undefined;
  };

// Undefined while a part loads; null once one failed.
function toReading<TEntry>(
  { history, isHistoryFailed, entries, count, toTarget }: ReadingParams<TEntry>,
): WatchedCount | null | undefined {
  if (isHistoryFailed || entries === null) return null;
  if (!history || !entries) return undefined;

  const watched = countWatched({ targets: entries.map(toTarget), history });

  return { watched, total: count };
}

export function useWatchedCount<TEntry>(
  { entries, count, toTarget }: WatchedCountParams<TEntry>,
): Observable<WatchedCount | null | undefined> {
  // None of no items is watched, whatever the history or the entries' read say.
  if (count === 0) return of({ watched: 0, total: 0 });

  const { history, historyStatus } = useUser();

  return combineLatest([history, historyStatus, entries]).pipe(
    map(([$history, { kind }, $entries]) =>
      toReading({
        history: $history,
        isHistoryFailed: kind === 'error',
        entries: $entries,
        count,
        toTarget,
      })
    ),
    // The count is fixed for the store's life, so the watched count tells readings apart.
    distinctUntilChanged(Object.is, (reading) => reading?.watched ?? reading),
    multicast(),
  );
}
