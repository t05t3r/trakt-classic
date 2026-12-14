import { posterCards } from '$test/beds/media/posterCards.ts';

// The name of each poster grid card under `container`, in page order.
export function posterCardNames(container: HTMLElement) {
  return posterCards(container).map(({ name }) => name);
}
