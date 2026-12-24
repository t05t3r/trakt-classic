import { firstTabbable } from './firstTabbable.ts';

// A hint opening with the dialog pauses its focus trap, which then skips the first focus.
export function focusInside(event: Event, content: HTMLElement | null): void {
  event.preventDefault();
  requestAnimationFrame(() => {
    if (!content || content.contains(document.activeElement)) return;
    (firstTabbable(content) ?? content).focus({ preventScroll: true });
  });
}
