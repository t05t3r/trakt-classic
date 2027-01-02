import { observeResize } from './observeResize.ts';

// The keyboard scrolls what holds the focus, and not every browser lets Tab reach a scroller by itself.
export const tabStopOnOverflow = observeResize((node) => {
  if (node.scrollHeight > node.clientHeight) {
    node.setAttribute('tabindex', '0');
    return;
  }
  node.removeAttribute('tabindex');
});
