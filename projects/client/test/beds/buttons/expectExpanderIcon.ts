import { expect } from 'vitest';

type ExpanderState = {
  // The button that opens the part, which holds the icon.
  control: HTMLElement;
  isOpen: boolean;
};

export function expectExpanderIcon(
  icon: Element | Nil,
  { control, isOpen }: ExpanderState,
) {
  expect(icon).toHaveClass('trakt-icon-expander');
  expect(icon).toHaveAttribute('aria-hidden', 'true');
  expect(control).toHaveAttribute('aria-expanded', String(isOpen));
  expect(icon?.closest('[aria-expanded]')).toBe(control);
  // The class turns the icon up under the selector this matches.
  expect(icon?.closest("[aria-expanded='true']")).toBe(isOpen ? control : null);
}
