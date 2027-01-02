import type {
  PagedCard,
  PagedReading,
} from '$lib/features/paging/stores/usePagedItems.ts';

type Reading = PagedReading<unknown, PagedCard>;

export type CountedReading =
  & Pick<Reading, 'status' | 'itemCount'>
  & Readonly<{ pages: Pick<Reading['pages'], 'total'> }>;

// Undefined while the count may still land; null once the counts landed without one, or failed.
export function toKnownItemCount(
  reading: CountedReading | undefined,
): number | null | undefined {
  if (reading?.itemCount !== undefined) return reading.itemCount;
  if (reading?.status.kind === 'error') return null;
  // The item count lands with the page count, so a page count alone means none comes.
  if (reading?.pages.total !== undefined) return null;

  return undefined;
}
