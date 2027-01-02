import { screen } from '@testing-library/svelte';

// Whether each comment's card shows its text whole, in document order, failing when no card is drawn.
export function wholeCards(): ReadonlyArray<boolean> {
  return screen
    .getAllByRole('article')
    .map((card) => card.querySelector('[data-fit="whole"]') !== null);
}
