import { screen } from '@testing-library/svelte';

// Each toast's message, in the order the status region shows them.
export function toastTexts(): ReadonlyArray<string> {
  return Array.from(
    screen.getByRole('status').children,
    (toast) => toast.textContent?.trim() ?? '',
  );
}
