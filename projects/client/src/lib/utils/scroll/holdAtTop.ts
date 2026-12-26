import { GlobalEventBus } from '$lib/utils/events/GlobalEventBus.ts';

// A page whose height ends in a fraction can clamp the scroll by up to a pixel
// when it shrinks, so a move that small is still the hold's own.
const CLAMP_TOLERANCE = 1;

// Content above the element keeps loading and the element may land late, so it is held at the top
// until a press, a key or a scroll the hold did not make: the reader or a restore took over.
export function holdAtTop(find: () => Element | Nil): () => void {
  const rootStyle = document.documentElement.style;
  let heldAt = 0;
  let isReleased = false;
  const scroll = () => {
    find()?.scrollIntoView({ block: 'start' });
    heldAt = window.scrollY;
  };
  // A browser anchoring the page to content that moves scrolls it too, which reads as the reader's.
  rootStyle.setProperty('overflow-anchor', 'none');
  scroll();

  const observer = new ResizeObserver(scroll);
  observer.observe(document.body);

  // Once only, since a second call would turn on the anchoring a newer hold keeps off.
  const release = () => {
    if (isReleased) return;

    isReleased = true;
    rootStyle.removeProperty('overflow-anchor');
    observer.disconnect();
    unregisters.forEach((unregister) => unregister());
  };
  const bus = GlobalEventBus.getInstance();
  const unregisters = [
    bus.register('scroll', () => {
      if (Math.abs(window.scrollY - heldAt) > CLAMP_TOLERANCE) release();
    }),
    bus.register('pointerdown', release),
    bus.register('keydown', release),
  ];

  return release;
}
