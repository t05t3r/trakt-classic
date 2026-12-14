import { captionLine } from '$test/beds/media-card/captionLine.ts';

// The text a fanart card's caption line holds outside its tags, such as a space between two of them.
export function captionTextOutsideTags(card: Element): string {
  return [...captionLine(card).childNodes]
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.textContent)
    .join('');
}
