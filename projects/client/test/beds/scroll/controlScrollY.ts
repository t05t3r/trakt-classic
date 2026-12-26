import { onTestFinished } from 'vitest';

// jsdom never scrolls, so the test sets the page's scrollY itself, with no scroll event.
export function controlScrollY() {
  const found = Object.getOwnPropertyDescriptor(window, 'scrollY');
  onTestFinished(() => {
    if (found) Object.defineProperty(window, 'scrollY', found);
  });

  let scrollY = 0;
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    get: () => scrollY,
  });

  return (next: number) => {
    scrollY = next;
  };
}
