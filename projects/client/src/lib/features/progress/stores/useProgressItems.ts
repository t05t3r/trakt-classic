import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import type { ProgressFilters } from '$lib/features/progress/ProgressFilters.ts';
import type { ProgressReading } from '$lib/features/progress/ProgressReading.ts';
import { useDroppedItems } from '$lib/features/progress/stores/useDroppedItems.ts';
import {
  type ProgressListValues,
  useProgressList,
} from '$lib/features/progress/stores/useProgressList.ts';
import type { Observable } from 'rxjs';

export type ProgressItemsValues =
  & Omit<ProgressListValues, 'filters'>
  & Readonly<{ filters: ProgressFilters }>;

type UseProgressItemsParams = {
  values: ProgressItemsValues;
  watched: Observable<WatchedFilter | null>;
  replacePage: (page: number) => void;
};

export function useProgressItems(
  { values: { filters, hidesCompleted, show, page }, watched, replacePage }:
    UseProgressItemsParams,
): Observable<ProgressReading> {
  if (filters.view === 'dropped') {
    return useDroppedItems({
      values: { filters, hidesCompleted, page },
      watched,
      replacePage,
    });
  }

  return useProgressList({
    values: { filters, hidesCompleted, show, page },
    watched,
    replacePage,
  });
}
