import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import type { Pathname } from '$app/types';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { expect } from 'vitest';

// Presses the link of an empty language as SvelteKit's router would follow it.
export async function followShowAllLanguages(path: Pathname): Promise<void> {
  const href = `${path}?language=all` as const;
  const link = await screen.findByRole('link', { name: 'Show all languages' });
  expect(link).toHaveAttribute('href', href);
  link.addEventListener('click', (event) => {
    event.preventDefault();
    void goto(resolve(href), { replaceState: true });
  });
  await userEvent.click(link);
}
