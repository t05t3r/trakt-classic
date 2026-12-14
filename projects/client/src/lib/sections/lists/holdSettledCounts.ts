import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { settledReading } from '$lib/features/query/settledReading.ts';
import {
  type CountedValues,
  holdPagedCounts,
  type PagedCounts,
  type PagedValues,
} from '$lib/sections/lists/holdPagedCounts.ts';
import type { LiveReading } from '$lib/sections/lists/LiveReading.ts';

export type HeldCounts<V, R> =
  & Pick<LiveReading<V, R>, 'live'>
  & Readonly<{
    // The counts of the last settled reading that was no error, which the next call holds.
    saved: CountedValues<V> | undefined;
    counts: PagedCounts;
  }>;

// A missing or loading reading shows the saved counts; an error shows its own and saves none.
export function holdSettledCounts<
  V extends PagedValues,
  R extends PagedCounts & Readonly<{ status: SectionStatus<unknown> }>,
>(
  before: Pick<HeldCounts<V, R>, 'saved'> | undefined,
  { live, values }: LiveReading<V, R>,
): HeldCounts<V, R> {
  const saved = before?.saved;
  const settled = settledReading(live);

  if (!settled) {
    return {
      saved,
      live,
      counts: holdPagedCounts({ held: saved, live, values }),
    };
  }

  if (settled.status.kind === 'error') {
    return { saved, live, counts: settled };
  }

  return { saved: { values, counts: settled }, live, counts: settled };
}
