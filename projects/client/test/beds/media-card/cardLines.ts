import { within } from '@testing-library/svelte';

export function cardLines(
  container: HTMLElement,
): ReadonlyArray<string | undefined> {
  return within(container).queryAllByRole('heading', { level: 4 })
    .map((heading) => heading.textContent?.trim());
}
