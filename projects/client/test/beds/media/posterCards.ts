import { posterGridCells } from '$test/beds/media/posterGridCells.ts';

// Each poster grid cell's card, by the name of its first link, and whether it is faded.
export function posterCards(container: HTMLElement) {
  return posterGridCells(container).map((cell) => ({
    name: cell.querySelector('a')?.getAttribute('aria-label'),
    isFaded: cell.querySelector('.trakt-watched-fade.is-faded') !== null,
  }));
}
