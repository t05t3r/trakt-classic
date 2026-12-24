import { useMedia } from '$lib/stores/css/useMedia.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';

// Whether the item is the current one, or its place among the items while it is.
type ActiveItem = boolean | number;

const scrollOffset = 8;
export function scrollActiveItemIntoView(
  element: HTMLElement,
  active: ActiveItem,
) {
  let current = active;
  let rafId: number | null = null;
  let isReducedMotion = false;
  const reducedMotion = useMedia(WELL_KNOWN_MEDIA_QUERY.reducedMotion)
    .subscribe((matches) => {
      isReducedMotion = matches;
    });

  const cancelScroll = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
  };

  const doScroll = (active: ActiveItem, behavior: 'smooth' | 'instant') => {
    // Before the check, so an item that stops being current drops the scroll it still had pending.
    cancelScroll();
    if (active === false) return;

    const parent = element.parentElement;
    if (!parent) return;

    const parentRight = parent.scrollLeft + parent.clientWidth;
    const elementLeft = element.offsetLeft;
    const elementRight = elementLeft + element.offsetWidth;
    const isOutOfView = elementRight > parentRight ||
      elementLeft < parent.scrollLeft;

    if (!isOutOfView) return;

    rafId = requestAnimationFrame(() => {
      parent.scrollTo({
        left: elementLeft - scrollOffset,
        behavior,
      });
    });
  };

  doScroll(active, 'instant');

  return {
    update: (active: ActiveItem) => {
      // Svelte's first update after the mount can repeat the value, and would undo a scroll by hand.
      if (active === current) return;
      current = active;
      doScroll(active, isReducedMotion ? 'instant' : 'smooth');
    },
    destroy: () => {
      cancelScroll();
      reducedMotion.unsubscribe();
    },
  };
}
