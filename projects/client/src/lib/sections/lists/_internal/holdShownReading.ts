import type { ListItemsSectionReading } from '$lib/sections/lists/ListItemsSectionProps.ts';
import type { ListReading } from '$lib/sections/lists/ListReaderProps.ts';

// A page's values, which name the page they read.
type PagedValues = Readonly<{ page: number }>;

type SectionReading = ListItemsSectionReading<unknown>;

// A reading with the values and the key that built it.
export type ShownReading<V, R> = Readonly<{
  reading: R | undefined;
  values: V;
  key: string;
}>;

// What the reader handed out, under the live values and their key.
export type LiveReading<V, R> = Readonly<{
  read: ListReading<R> | undefined;
  values: V;
  key: string;
}>;

export type HeldReading<V, R extends SectionReading> = Readonly<{
  // What the grid and the cover show, and what the next call holds.
  shown: ShownReading<V, R>;
  // The live values' own reading, unread while the reader has none for their key.
  live: R | undefined;
  section: Pick<R, 'status' | 'pages'> | undefined;
  // A later read is on its way while the shown reading stays.
  pending: boolean;
  // The held cards belong to other values than the live ones, which a reload never does.
  holdsOtherValues: boolean;
}>;

// JSON drops an undefined field, so this is the values' key without their page.
const keyWithoutPage = (values: PagedValues) =>
  JSON.stringify({ ...values, page: undefined });

// A later values' read leaves the cards on screen until it is no longer loading.
export function holdShownReading<
  V extends PagedValues,
  R extends SectionReading,
>(
  held: ShownReading<V, R> | undefined,
  { read, values, key }: LiveReading<V, R>,
): HeldReading<V, R> {
  const live = read?.key === key ? read.reading : undefined;
  const isLiveLoading = !live || live.status.kind === 'loading';

  if (held?.reading?.status.kind !== 'ready' || !isLiveLoading) {
    return {
      shown: { reading: live, values, key },
      live,
      section: live,
      pending: false,
      holdsOtherValues: false,
    };
  }

  // The total holds across a page change alone, since any other change can move it.
  const heldTotal = keyWithoutPage(held.values) === keyWithoutPage(values)
    ? held.reading.pages.total
    : undefined;

  return {
    shown: held,
    live,
    section: {
      status: held.reading.status,
      pages: {
        current: live?.pages.current ?? values.page,
        total: live?.pages.total ?? heldTotal,
      },
    },
    pending: true,
    holdsOtherValues: held.key !== key,
  };
}
