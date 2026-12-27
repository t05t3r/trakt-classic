import { onTestFinished } from 'vitest';

// jsdom gives a range no boxes, and the editor scrolls to its caret.
export function stubRangeRects() {
  const { getClientRects, getBoundingClientRect } = Range.prototype;
  Range.prototype.getClientRects = () =>
    Object.assign([new DOMRect()], { item: () => new DOMRect() });
  Range.prototype.getBoundingClientRect = () => new DOMRect();
  onTestFinished(() => {
    Range.prototype.getClientRects = getClientRects;
    Range.prototype.getBoundingClientRect = getBoundingClientRect;
  });
}
