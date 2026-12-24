import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import { toProgressReading } from '$lib/features/progress/_internal/toProgressReading.ts';
import type { ProgressReading } from '$lib/features/progress/ProgressReading.ts';
import {
  type ProgressRowsValues,
  useProgressRows,
} from '$lib/features/progress/stores/_internal/useProgressRows.ts';
import { combineLatest, map, type Observable } from 'rxjs';

export type ProgressItemsValues =
  & ProgressRowsValues
  & Readonly<{ page: number }>;

type UseProgressItemsParams = {
  values: ProgressItemsValues;
  watched: Observable<WatchedFilter | null>;
  replacePage: (page: number) => void;
};

export function useProgressItems(
  { values: { page, ...values }, watched, replacePage }: UseProgressItemsParams,
): Observable<ProgressReading> {
  // The rows are filtered and sorted before the eye joins, so a fade toggle does neither again.
  const reading = combineLatest([useProgressRows(values), watched]).pipe(
    map(([status, filter]) =>
      toProgressReading({ status, watched: filter, page })
    ),
  );

  return withPageClamp({ reading, page, replacePage });
}
