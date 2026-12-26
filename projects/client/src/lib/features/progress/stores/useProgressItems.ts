import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { useEyeJudge } from '$lib/features/filters/stores/useEyeJudge.ts';
import { withHeldHide } from '$lib/features/filters/withHeldHide.ts';
import { withPageClamp } from '$lib/features/paging/withPageClamp.ts';
import { toProgressReading } from '$lib/features/progress/_internal/toProgressReading.ts';
import type {
  CardedProgressEntry,
  ProgressReading,
} from '$lib/features/progress/ProgressReading.ts';
import {
  type ProgressRowsValues,
  useProgressRows,
} from '$lib/features/progress/stores/_internal/useProgressRows.ts';
import { combineLatest, map, type Observable } from 'rxjs';

export type ProgressItemsValues =
  & ProgressRowsValues
  & Readonly<{ page: number; hidden: EyeStates }>;

type UseProgressItemsParams = {
  values: ProgressItemsValues;
  states: Observable<EyeStates>;
  replacePage: (page: number) => void;
};

export function useProgressItems(
  { values: { page, hidden, ...values }, states, replacePage }:
    UseProgressItemsParams,
): Observable<ProgressReading> {
  // The rows are narrowed and sorted before the eye joins, so a fade toggle does neither again.
  const reading = combineLatest([
    useProgressRows(values),
    useEyeJudge<CardedProgressEntry>(withHeldHide({ states, hidden }), {
      progressOf: ({ entry }) => entry,
    }),
  ]).pipe(
    map(([status, { judge }]) => toProgressReading({ status, judge, page })),
  );

  return withPageClamp({ reading, replacePage });
}
