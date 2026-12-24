import { mountElement } from '$test/beds/dom/mountElement.ts';

// Component styles never reach jsdom, so a sheet hides what the layout's CSS would.
export function hideByStyle(selector: string): void {
  mountElement('style', document.head).textContent =
    `${selector} { display: none; }`;
}
