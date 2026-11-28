import type { PosterGridProps } from './PosterGridProps.ts';

export type DividedPosterGridProps<T> =
  & Pick<
    PosterGridProps<T>,
    'items' | 'key' | 'item' | 'art'
  >
  & {
    dayOf: (item: T) => Date;
    // Left out, the dividers show no time spent.
    minutesOf?: (item: T) => number;
    // Off, the items run on in one grid.
    divided: boolean;
    // A change shows every hidden day again; the grid holds them until then.
    resetKey: string;
  };
