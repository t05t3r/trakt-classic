import { screen } from '@testing-library/svelte';

const messageOf = (toast: Element) => toast.textContent?.trim() ?? '';

// Each toast's message, or what `read` takes from it, in the order the status region shows them.
export function toastTexts(): ReadonlyArray<string>;
export function toastTexts<T>(read: (toast: Element) => T): ReadonlyArray<T>;
export function toastTexts(
  read: (toast: Element) => unknown = messageOf,
): ReadonlyArray<unknown> {
  return Array.from(screen.getByRole('status').children, read);
}
