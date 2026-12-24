import type {
  PagedCard,
  PagedReading,
} from '$lib/features/paging/stores/usePagedItems.ts';
import type { PageMeta } from '$lib/requests/models/Paginatable.ts';
import { valuesKey } from '$lib/features/query/valuesKey.ts';

// A page's values, which name the page they read.
export type PagedValues = Readonly<{ page: number }>;

// A page's counts: `total` and `meta` stay undefined until a read gives them.
export type PagedCounts = Readonly<{
  pages: PagedReading<unknown, PagedCard>['pages'];
  meta?: PageMeta;
}>;

// A reading's counts, with the values that read them.
export type CountedValues<V> = Readonly<{ values: V; counts: PagedCounts }>;

type HoldPagedCountsParams<V extends PagedValues> = Readonly<{
  // The counts of a reading read before.
  held: CountedValues<V> | undefined;
  live: PagedCounts | undefined;
  values: V;
}>;

// JSON drops an undefined field, so this is the values' key without their page.
const keyWithoutPage = (values: PagedValues) =>
  valuesKey({ ...values, page: undefined });

const sharesAllButPage = (before: PagedValues, after: PagedValues) =>
  keyWithoutPage(before) === keyWithoutPage(after);

// The total and meta hold across a page change alone, since any other change can move them.
export function holdPagedCounts<V extends PagedValues>(
  { held, live, values }: HoldPagedCountsParams<V>,
): PagedCounts {
  const kept = held && sharesAllButPage(held.values, values)
    ? held.counts
    : undefined;

  return {
    pages: {
      current: live?.pages.current ?? values.page,
      total: live?.pages.total ?? kept?.pages.total,
    },
    meta: live?.meta ?? kept?.meta,
  };
}
