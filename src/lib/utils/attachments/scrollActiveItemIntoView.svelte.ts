import { useMedia } from '#lib/stores/css/useMedia.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '#lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import type { Attachment } from 'svelte/attachments';

// Whether the item is the current one, or its place among the items while it is.
type ActiveItem = boolean | number;

const SCROLL_OFFSET = 8;

function scrollIntoParent(
  element: HTMLElement,
  behavior: 'smooth' | 'instant',
): (() => void) | undefined {
  const parent = element.parentElement;
  if (!parent) return;

  const parentRight = parent.scrollLeft + parent.clientWidth;
  const elementLeft = element.offsetLeft;
  const elementRight = elementLeft + element.offsetWidth;
  const isOutOfView = elementRight > parentRight ||
    elementLeft < parent.scrollLeft;

  if (!isOutOfView) return;

  const frame = requestAnimationFrame(() => {
    parent.scrollTo({
      left: elementLeft - SCROLL_OFFSET,
      behavior,
    });
  });
  return () => cancelAnimationFrame(frame);
}

export function scrollActiveItemIntoView(
  toActive: () => ActiveItem,
): Attachment<HTMLElement> {
  return (element) => {
    let isMounted = false;
    let isReducedMotion = false;
    const reducedMotion = useMedia(WELL_KNOWN_MEDIA_QUERY.reducedMotion)
      .subscribe((matches) => {
        isReducedMotion = matches;
      });

    // Derived, since an update that repeats the value would undo a scroll by hand.
    const active = $derived(toActive());

    $effect(() => {
      const isInstant = !isMounted || isReducedMotion;
      isMounted = true;
      if (active === false) return;

      // Cancelled as the value changes, so an item that stops being current drops its pending scroll.
      return scrollIntoParent(element, isInstant ? 'instant' : 'smooth');
    });

    return () => reducedMotion.unsubscribe();
  };
}
