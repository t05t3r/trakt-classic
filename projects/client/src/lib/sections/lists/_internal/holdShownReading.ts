import { settledReading } from '$lib/features/query/settledReading.ts';
import type { ListItemsSectionReading } from '$lib/sections/lists/ListItemsSectionProps.ts';
import {
  holdPagedCounts,
  type PagedValues,
} from '$lib/sections/lists/holdPagedCounts.ts';
import type { LiveReading } from '$lib/sections/lists/LiveReading.ts';

type SectionReading = ListItemsSectionReading<unknown>;

// A reading with the values and the key that built it.
export type ShownReading<V, R> = Readonly<{
  reading: R | undefined;
  values: V;
  key: string;
}>;

export type HeldReading<V, R extends SectionReading> =
  & Pick<LiveReading<V, R>, 'live'>
  & Readonly<{
    // What the grid and the cover show, and what the next call holds.
    shown: ShownReading<V, R>;
    section: Pick<R, 'status' | 'pages'> | undefined;
    // A later read is on its way while the shown reading stays.
    pending: boolean;
  }>;

// A later values' read leaves the cards on screen until it is no longer loading.
export function holdShownReading<
  V extends PagedValues,
  R extends SectionReading,
>(
  before: Pick<HeldReading<V, R>, 'shown'> | undefined,
  { live, values, key }: LiveReading<V, R>,
): HeldReading<V, R> {
  const held = before?.shown;
  const settled = settledReading(live);

  if (held?.reading?.status.kind !== 'ready' || settled) {
    return {
      shown: { reading: live, values, key },
      live,
      section: live,
      pending: false,
    };
  }

  const { pages } = holdPagedCounts({
    held: { values: held.values, counts: held.reading },
    live,
    values,
  });

  return {
    shown: held,
    live,
    section: { status: held.reading.status, pages },
    pending: true,
  };
}
