import { within } from '@testing-library/svelte';

export function tabTexts(
  container: HTMLElement = document.body,
): ReadonlyArray<string | undefined> {
  return within(container).getAllByRole('tab').map((tab) =>
    tab.textContent?.trim()
  );
}
