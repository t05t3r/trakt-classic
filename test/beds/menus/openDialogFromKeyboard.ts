import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { expect } from 'vitest';

type OpenDialogFromKeyboardParams = {
  trigger: HTMLElement;
  dialog: string;
  // The button the dialog opens with its focus on.
  focused: string;
};

export async function openDialogFromKeyboard(
  { trigger, dialog, focused }: OpenDialogFromKeyboardParams,
): Promise<HTMLElement> {
  trigger.focus();
  await userEvent.keyboard('{Enter}');
  const opened = await screen.findByRole('dialog', { name: dialog });
  await waitFor(() =>
    expect(within(opened).getByRole('button', { name: focused })).toHaveFocus()
  );
  return opened;
}
