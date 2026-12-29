import { toShownBox } from './toShownBox.ts';

function toClippers(element: Element): ReadonlyArray<Element> {
  const parent = element.parentElement;
  // The page scrolls under the viewport, so it clips nothing.
  if (!parent || parent === document.body) return [];

  const rest = toClippers(parent);
  return getComputedStyle(parent).overflowX === 'visible'
    ? rest
    : [parent, ...rest];
}

// Reads the box anew on each call, but what clips it once.
export function toShownAnchor(element: HTMLElement) {
  const clippers = toClippers(element);
  // The element itself, whose tooltip bits-ui hides when the element does.
  if (clippers.length === 0) return element;

  return {
    // What the tooltip follows as it scrolls.
    contextElement: element,
    getBoundingClientRect: () =>
      toShownBox({
        box: element.getBoundingClientRect(),
        clips: clippers.map((clipper) => clipper.getBoundingClientRect()),
      }),
  };
}
