import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type { ListItemsSectionReading } from '#lib/sections/lists/ListItemsSectionProps.ts';

type PagedReadingParams<T> = {
  status: SectionStatus<ReadonlyArray<T>>;
  current: number;
  total?: number;
};

// A page's reading in this status, its total unknown unless given.
export const pagedReadingOf = <T>({
  status,
  current,
  total,
}: PagedReadingParams<T>): ListItemsSectionReading<T> => ({ status, pages: { current, total } });
