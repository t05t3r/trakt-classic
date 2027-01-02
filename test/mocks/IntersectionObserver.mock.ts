import { untrack } from 'svelte';

type Callback = (
  entries: IntersectionObserverEntry[],
  observer: IntersectionObserver,
) => void;

globalThis.IntersectionObserver = class MockIntersectionObserver
  implements IntersectionObserver {
  readonly root = null;
  readonly rootMargin = '0px';
  readonly scrollMargin = '0px';
  readonly thresholds = [0];
  #callback: Callback;
  constructor(
    callback: Callback,
    _options?: IntersectionObserverInit,
  ) {
    this.#callback = callback;
  }
  observe(target: Element) {
    const entry: IntersectionObserverEntry = {
      isIntersecting: true,
      intersectionRatio: 1,
      time: performance.now(),
      boundingClientRect: new DOMRectReadOnly(),
      intersectionRect: new DOMRectReadOnly(),
      rootBounds: null,
      target,
    };
    // A browser reports after the effect that observes, which tracks none of it.
    untrack(() => this.#callback([entry], this));
  }
  disconnect() {}
  unobserve() {}
  takeRecords() {
    return [];
  }
};
