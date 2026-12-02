import { within } from '@testing-library/svelte';

export function menuLinkRows(
  scope: HTMLElement = document.body,
): ReadonlyArray<HTMLElement> {
  return within(scope)
    .getAllByRole('menuitem')
    .filter((row) => row.hasAttribute('href'));
}
