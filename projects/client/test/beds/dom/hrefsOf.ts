import { screen } from '@testing-library/svelte';

export function hrefsOf(name: string): ReadonlyArray<string | null> {
  return screen.getAllByRole('link', { name }).map((link) =>
    link.getAttribute('href')
  );
}
