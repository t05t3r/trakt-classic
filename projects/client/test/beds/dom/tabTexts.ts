import { screen } from '@testing-library/svelte';

export function tabTexts(): ReadonlyArray<string | undefined> {
  return screen.getAllByRole('tab').map((tab) => tab.textContent?.trim());
}
