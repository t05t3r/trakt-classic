import { captionLine } from '$test/beds/media-card/captionLine.ts';

const textOf = (tag: Element) => tag.textContent?.trim();

// Each tag on a fanart card's caption line, in order, as `read` takes it: its trimmed text by default.
export function captionTags(card: Element): ReadonlyArray<string | undefined>;
export function captionTags<T>(
  card: Element,
  read: (tag: Element) => T,
): ReadonlyArray<T>;
export function captionTags(
  card: Element,
  read: (tag: Element) => unknown = textOf,
): ReadonlyArray<unknown> {
  return [...captionLine(card).children].map(read);
}
