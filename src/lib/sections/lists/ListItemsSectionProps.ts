import type { ResolvedPathname } from '$app/types';
import type { SectionStatus } from '#lib/components/feedback/SectionStatus.ts';
import type {
  PagedCard,
  PagedReading,
} from '#lib/features/paging/stores/usePagedItems.ts';
import type { ToolbarHost } from '#lib/sections/subnav/ToolbarHost.ts';
import type { Snippet } from 'svelte';

// A page's reading, unmapped: `total` is undefined until a read gives a count.
export type ListItemsSectionReading<T> = Readonly<{
  status: SectionStatus<ReadonlyArray<T>>;
  pages: PagedReading<unknown, PagedCard>['pages'];
}>;

export type ListItemsSectionProps<T> = {
  // Undefined until the page's read gives its first value.
  reading: ListItemsSectionReading<T> | undefined;
  // A later read is on its way while the reading shown stays, so the section is busy.
  pending: boolean;
  // Without one, no title bar or description shows; an empty description leaves out only the description.
  heading?: { title: string; href: ResolvedPathname; description: string };
  emptyText: string;
  grid: Snippet<[ReadonlyArray<T>]>;
  toolbar: Snippet<[ToolbarHost]>;
  // The grid's cells, which the focus keeper hands on between, in one grid or several; `PosterGrid` cells by default.
  cellSelector?: string;
};
