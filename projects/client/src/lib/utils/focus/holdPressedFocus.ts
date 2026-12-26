import type { Attachment } from 'svelte/attachments';
import { createFocusRetention } from './createFocusRetention.ts';

// Hands the fallback the focus a pressed control drops when its own press makes it leave.
export function holdPressedFocus(
  fallbackOf: () => HTMLElement | Nil,
): Attachment<HTMLElement> {
  return (control) => {
    const retention = createFocusRetention();
    // Remembered on the press, since a Safari click leaves the focus on the body.
    const remember = () => retention.remember(control);

    control.addEventListener('click', remember);

    return () => {
      control.removeEventListener('click', remember);
      retention.settle(fallbackOf());
    };
  };
}
