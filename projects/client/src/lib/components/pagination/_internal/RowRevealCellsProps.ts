import type { Snippet } from 'svelte';
import type { RowReveal } from '../RowReveal.ts';

type Columns = { desktop: number; tablet: number; mobile: number };

export type RowRevealCellsProps<T> = {
  items: ReadonlyArray<T>;
  key: (item: T) => string | number;
  columns: Columns;
  rowMax: number;
  rowCount: number;
  reveal?: RowReveal;
  item: Snippet<[T]>;
  // Both are gutterless on phones. A posters grid draws a divider between
  // pairs, so its `columns.mobile` must be 2; a fanart grid draws none.
  variant?: 'posters' | 'fanart';
  // The columns a row counts at each width, `columns` by default.
  rowColumns?: Columns;
  // Renders after the cells, inside the root whose focus the grid keeps.
  trailing?: Snippet<[RowReveal]>;
};
