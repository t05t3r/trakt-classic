import { screen } from '@testing-library/svelte';

export function readCheckedMenuCheckboxes(): ReadonlyArray<string | undefined> {
  return screen
    .getAllByRole('menuitemcheckbox')
    .filter((item) => item.getAttribute('aria-checked') === 'true')
    .map((item) => item.textContent?.trim());
}
