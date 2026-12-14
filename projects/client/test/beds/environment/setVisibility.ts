import { onTestFinished } from 'vitest';

// The event bubbles to window, where the query client's focus manager listens for it.
export function setVisibility(state: DocumentVisibilityState): void {
  onTestFinished(() => {
    Reflect.deleteProperty(document, 'visibilityState');
  });
  Object.defineProperty(document, 'visibilityState', {
    configurable: true,
    get: () => state,
  });
  document.dispatchEvent(new Event('visibilitychange', { bubbles: true }));
}
