import { waitForEnabled } from '$test/beds/buttons/waitForEnabled.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';

// Sends a comment's open form once its button answers.
export async function sendComment(
  label: 'Post' | 'Save' = 'Post',
): Promise<void> {
  await userEvent.click(
    await waitForEnabled(screen.getByRole('button', { name: label })),
  );
}
