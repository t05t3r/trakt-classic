import { within } from '@testing-library/svelte';

// The text of every level-3 heading in `scope`, the whole page by default, in order: the names of the list rows, or of a sortable block's items.
export function listRowNames(
  scope: HTMLElement = document.body,
): ReadonlyArray<string | null> {
  return within(scope).queryAllByRole('heading', { level: 3 })
    .map(({ textContent }) => textContent);
}
