import { within } from '@testing-library/svelte';

// The accessible names of the buttons in `scope`, in page order.
export function buttonNames(
  scope: HTMLElement = document.body,
): ReadonlyArray<string | undefined> {
  const names = new Map<Element | null, string>();
  // The query computes each name for the matcher alone, so the matcher keeps it.
  const buttons = within(scope).getAllByRole('button', {
    name: (name, element) => {
      names.set(element, name);
      return true;
    },
  });

  return buttons.map((button) => names.get(button));
}
