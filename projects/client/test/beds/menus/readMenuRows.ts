import { within } from '@testing-library/svelte';

export function readMenuRows(
  role: 'menuitem' | 'menuitemradio' | 'menuitemcheckbox' = 'menuitem',
  scope: HTMLElement = document.body,
): ReadonlyArray<string | undefined> {
  return within(scope)
    .getAllByRole(role)
    .map((row) => row.textContent?.trim());
}
