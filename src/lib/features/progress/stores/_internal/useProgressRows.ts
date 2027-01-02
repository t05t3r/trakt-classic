import { LOADING_STATUS } from '#lib/components/feedback/LOADING_STATUS.ts';
import type {
  NeverEmptyStatus,
  SectionStatus,
} from '#lib/components/feedback/SectionStatus.ts';
import {
  type UserDropped,
  useUser,
} from '#lib/features/auth/stores/useUser.ts';
import type { ProgressListFilter } from '#lib/features/lists/ProgressListFilter.ts';
import {
  type PendingDropLookup,
  usePendingDrops,
} from '#lib/features/media-actions/stores/usePendingDrops.ts';
import { matchesItemTerm } from '#lib/features/media-card/matchesItemTerm.ts';
import { toMediaCard } from '#lib/features/media-card/toMediaCard.ts';
import { partitionByDropped } from '#lib/features/progress/_internal/partitionByDropped.ts';
import { sortProgressRows } from '#lib/features/progress/_internal/sortProgressRows.ts';
import {
  type ListShows,
  toListRows,
} from '#lib/features/progress/_internal/toListRows.ts';
import { PROGRESS_SORTS } from '#lib/features/progress/PROGRESS_SORTS.ts';
import type { ProgressFilters } from '#lib/features/progress/ProgressFilters.ts';
import type { CardedProgressEntry } from '#lib/features/progress/ProgressReading.ts';
import { useListShows } from '#lib/features/progress/stores/_internal/useListShows.ts';
import { toFailedStatus } from '#lib/features/query/toFailedStatus.ts';
import { useSnapshotStatus } from '#lib/features/query/useSnapshot.ts';
import { toSortFacts } from '#lib/features/view-params/toSortFacts.ts';
import {
  type WatchedShowProgress,
  watchedShowsProgressQuery,
} from '#lib/requests/queries/sync/watchedShowsProgressQuery.ts';
import { dedupe } from '#lib/utils/array/dedupe.ts';
import { combineLatest, map, type Observable, of } from 'rxjs';

type ProgressRowsReads = [
  SectionStatus<ReadonlyArray<WatchedShowProgress>>,
  SectionStatus<UserDropped>,
  PendingDropLookup,
  NeverEmptyStatus<ListShows | null>,
];

const NO_LIST = { kind: 'ready', data: null } as const;

// A show that moves between two page reads comes twice, and has one row.
const dedupeShows = (rows: ReadonlyArray<WatchedShowProgress>) =>
  dedupe(({ show }) => show.id, rows);

export type ProgressRowsValues = Readonly<{
  filters: ProgressFilters;
  // Matched against the show's title alone; empty for none.
  term: string;
  show: number | null;
  // Narrows the rows to the list's shows, and adds the ones never started.
  list: ProgressListFilter | null;
}>;

// Loading until the dropped list is known too, so a dropped show's row never shows and then leaves.
function toRowsStatus(
  [rows, dropped, isPending, list]: ProgressRowsReads,
  { filters, term, show }: Omit<ProgressRowsValues, 'list'>,
): NeverEmptyStatus<ReadonlyArray<CardedProgressEntry>> {
  const failed = toFailedStatus([rows, dropped, list]);
  if (failed) return failed;
  if (
    rows.kind !== 'ready' || dropped.kind !== 'ready' || list.kind !== 'ready'
  ) {
    return LOADING_STATUS;
  }

  // Before a served row leaves for a Drop, or its show would come back as an added one.
  const listed = list.data === null
    ? rows.data
    : toListRows({ served: rows.data, list: list.data });
  const shown = listed.filter((row) =>
    (show === null || row.show.id === show) &&
    matchesItemTerm({ type: 'show', show: row.show }, term)
  );
  const partition = partitionByDropped({
    rows: shown,
    dropped: dropped.data,
    isPending,
  });

  const { view, sort } = filters;
  const { direction } = toSortFacts(sort, PROGRESS_SORTS[view]);

  const sorted = sortProgressRows({
    rows: partition[view],
    sort: { by: sort.by, how: direction },
  });

  return {
    kind: 'ready',
    data: sorted.map((entry) => ({
      entry,
      card: toMediaCard({ type: 'show', show: entry.show }),
    })),
  };
}

export function useProgressRows(
  { list, ...values }: ProgressRowsValues,
): Observable<NeverEmptyStatus<ReadonlyArray<CardedProgressEntry>>> {
  return combineLatest([
    // Emptiness waits for the filters and the partition.
    useSnapshotStatus(watchedShowsProgressQuery(), { select: dedupeShows }),
    useUser().droppedStatus,
    usePendingDrops(),
    list === null ? of(NO_LIST) : useListShows(list),
  ]).pipe(map((reads) => toRowsStatus(reads, values)));
}
