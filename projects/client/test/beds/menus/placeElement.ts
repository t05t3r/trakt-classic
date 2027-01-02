import { vi } from 'vitest';

type ElementPlace = { left: number; width: number; height?: number };

// jsdom gives every element a box of nothing at 0,0.
export function placeElement(
  element: HTMLElement,
  { left, width, height = 0 }: ElementPlace,
) {
  vi.spyOn(element, 'getBoundingClientRect')
    .mockReturnValue(new DOMRect(left, 0, width, height));
}
