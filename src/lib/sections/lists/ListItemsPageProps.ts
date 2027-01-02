import type { UserCoverChoice } from '#lib/sections/layout/UserCoverChoice.ts';
import type { Observable } from 'rxjs';
import type { Snippet } from 'svelte';
import type { ToolbarHost } from '#lib/sections/subnav/ToolbarHost.ts';
import type { ListItemsSectionProps, ListItemsSectionReading } from './ListItemsSectionProps.ts';

// Derived from the reading, so a page's grid needs no row annotation.
export type RowOf<R> = R extends ListItemsSectionReading<infer T> ? T : never;

export type ListItemsPageToolbar<V, R> = Readonly<{
  values: V;
  // The live values' own reading, undefined until the reader has one for them.
  reading: R | undefined;
  host: ToolbarHost;
}>;

// A title bar, or the section's name for a screen reader where the page has none.
type ListItemsPageHeading =
  | {
      heading: NonNullable<ListItemsSectionProps<unknown>['heading']>;
      hiddenHeading?: undefined;
    }
  | { heading?: undefined; hiddenHeading: string };

export type ListItemsPageProps<V, R> = ListItemsPageHeading & {
  // Undefined until the page's params are known.
  values: V | undefined;
  read: (values: V) => Observable<R>;
  coverChoice: UserCoverChoice;
  cellSelector?: string;
  emptyText: (values: V, reading: R | undefined) => string;
  toolbar: Snippet<[ListItemsPageToolbar<V, R>]>;
  // The rows, the values and their key, which resets what the grid holds, such as hidden days.
  grid: Snippet<[ReadonlyArray<RowOf<R>>, V, string]>;
};
