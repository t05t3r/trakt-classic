import type { NumberedPoster } from '$test/beds/pagination/numberedPosters.ts';
import { posterItem } from '$test/beds/pagination/posterItem.ts';
import type { Snippet } from 'svelte';

type NumberedRowRevealParams = {
  items: ReadonlyArray<NumberedPoster>;
  item?: Snippet<[NumberedPoster]>;
};

// A row-reveal grid's shape: six, four and two up, at most three rows, "Poster N" cells by default.
export function numberedRowReveal(
  { items, item = posterItem }: NumberedRowRevealParams,
) {
  return {
    items,
    key: (poster: NumberedPoster) => poster.id,
    columns: { desktop: 6, tablet: 4, mobile: 2 },
    rowMax: 3,
    item,
  };
}
