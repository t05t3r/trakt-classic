import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { expectOneReplace } from '$test/beds/url/expectOneReplace.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { expect } from 'vitest';

const button = (name: string) => screen.getByRole('button', { name });

// Opens the phone panel, then presses a toggle of the eye, which stands outside it.
export async function expectEyeKeepsPanelOpen(): Promise<void> {
  expect(controlledBy(button('Options')))
    .not.toContainElement(button('Fade or hide'));

  await userEvent.click(button('Options'));
  await openEyeMenu();
  await pressMenuCheckbox('Fade Watched');
  await waitFor(() => expectOneReplace());
  await waitNegativeClaim();

  expect(button('Options')).toHaveAttribute('aria-expanded', 'true');
}
