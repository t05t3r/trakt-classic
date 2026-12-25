import { within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { expect } from 'vitest';

export async function pressMenuCheckbox(
  name: string,
  scope: HTMLElement = document.body,
): Promise<void> {
  const item = within(scope).getByRole('menuitemcheckbox', { name });
  await userEvent.click(item);
  expect(item.closest('[role="menu"]')).toHaveAttribute('data-state', 'open');
}
