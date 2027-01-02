import { fireEvent } from '@testing-library/svelte';

// A click that says which pointer made it, as user-event's own does not.
export function clickWith(
  element: Element,
  pointerType: 'mouse' | 'touch',
): Promise<boolean> {
  return fireEvent(
    element,
    new PointerEvent('click', {
      bubbles: true,
      cancelable: true,
      detail: 1,
      pointerType,
    }),
  );
}
