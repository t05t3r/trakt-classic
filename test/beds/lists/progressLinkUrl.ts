import { within } from '@testing-library/svelte';

// Where the progress link under `scope` leads, or null when it draws none.
export function progressLinkUrl(scope: HTMLElement): URL | null {
  const link = within(scope).queryByRole('link', {
    name: /^View watched progress for "/,
  });
  if (!link) return null;

  return new URL(link.getAttribute('href') ?? '', window.location.origin);
}
