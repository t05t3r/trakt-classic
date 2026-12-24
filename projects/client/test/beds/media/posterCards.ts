import { posterGridCells } from '$test/beds/media/posterGridCells.ts';

function cardName(cell: Element) {
  const link = cell.querySelector('a:not([aria-hidden="true"])');
  return link?.getAttribute('aria-label') ?? link?.textContent.trim();
}

// Each poster grid cell's card, by the name of its first announced link, and whether it is faded.
export function posterCards(container: HTMLElement) {
  return posterGridCells(container).map((cell) => ({
    name: cardName(cell),
    isFaded: cell.querySelector('.trakt-watched-fade.is-faded') !== null,
  }));
}
