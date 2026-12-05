import { POSTER_GRID_CELLS } from '$lib/components/media/POSTER_GRID_CELLS.ts';

// The cells of every poster grid under the container, in page order.
export function posterGridCells(
  container: HTMLElement,
): ReadonlyArray<HTMLElement> {
  return [...container.querySelectorAll<HTMLElement>(POSTER_GRID_CELLS)];
}
