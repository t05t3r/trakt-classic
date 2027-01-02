import type { Attachment } from 'svelte/attachments';
import { hint } from './hint.svelte.ts';

type CutTextHintParams = Readonly<{
  // For a text cut after a number of lines, not at the end of its one line.
  isClamped?: boolean;
}>;

// A clamp hides whole lines, so the height tells. One line is cut in width, and its letters may stand taller than it.
const isCut = (element: HTMLElement, isClamped: boolean) =>
  isClamped
    ? element.scrollHeight > element.clientHeight
    : element.scrollWidth > element.clientWidth;

// Shows an element's whole text in a tooltip while an ellipsis cuts it.
export function cutTextHint({
  isClamped = false,
}: CutTextHintParams = {}): Attachment<HTMLElement> {
  // Measured as the tooltip is about to open, so it follows a resize.
  return (element) =>
    hint(() =>
      isCut(element, isClamped)
        ? { content: element.textContent.trim(), isPassThrough: true, isOwnText: true }
        : undefined,
    )(element);
}
