import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { expect } from 'vitest';

export async function pickMenuRadio(
  name: string,
  scope: HTMLElement = document.body,
): Promise<void> {
  await userEvent.click(within(scope).getByRole('menuitemradio', { name }));
  await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
}
