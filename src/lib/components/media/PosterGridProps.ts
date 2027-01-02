import type { Snippet } from 'svelte';

export type PosterGridColumns = Readonly<{
  // From 1600; omitted, the desktop count holds there too.
  desktopXl?: number;
  desktop: number;
  tabletLarge: number;
  tabletSmall: number;
  mobile: number;
}>;

export type PosterGridArt = 'fanart' | undefined;

type PosterGridVariant =
  | { variant?: undefined; hasHeroPair?: never; trailing?: never }
  | {
      // The sidenav frame's gutterless ruled cells, with no phone divider, over `phoneDivider`.
      variant: 'frame';
      // The first two cells take half a row each, by position.
      hasHeroPair?: true;
      // A full-width last cell after the items, outside them.
      trailing?: Snippet;
    };

export type PosterGridProps<T> = {
  items: ReadonlyArray<T>;
  key: (item: T) => string | number;
  // Handed the grid's art, so a card draws what the columns are laid out for.
  item: Snippet<[T, PosterGridArt]>;
  // The 1px divider between a phone row's two posters; 'gutter' keeps the cells' gutters there.
  phoneDivider?: 'default' | 'none' | 'gutter';
  // A line under each cell but the last, as between the rows of a one-column grid.
  hasRowLines?: boolean;
  // The 20px above each cell and below the grid; 'rows' keeps it only between rows.
  gaps?: 'default' | 'rows';
  // 'none' stacks the rows flush at phone width; the grid keeps 20px above them.
  phoneGaps?: 'default' | 'none';
  // Cells past this index are hidden at tablet width, as Classic's related row.
  tabletLimit?: number;
  // Omitted, the grid takes the global poster column counts.
  columns?: PosterGridColumns;
  // Wide cards: fanart's column counts, or the frame's own in a frame, and no phone divider, over `columns` and `phoneDivider`.
  art?: PosterGridArt;
} & PosterGridVariant;
