import { posterGridCells } from '$test/beds/media/posterGridCells.ts';

// Each calendar cell's card, by the name of its first link, and whether it is faded.
export function calendarCards(container: HTMLElement) {
  return posterGridCells(container).map((cell) => ({
    name: cell.querySelector('a')?.getAttribute('aria-label'),
    isFaded: cell.querySelector('.trakt-calendar-card.is-faded') !== null,
  }));
}
