import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { expect } from 'vitest';

// Opens the phone panel, then presses Escape on `from`, an element outside the toolbar.
export async function expectEscapeClosesPanel(
  from: HTMLElement,
): Promise<void> {
  const gear = screen.getByRole('button', { name: 'Options' });

  await userEvent.click(gear);
  from.focus();
  await userEvent.keyboard('{Escape}');

  expect(gear).toHaveAttribute('aria-expanded', 'false');
  expect(gear).toHaveFocus();
}
