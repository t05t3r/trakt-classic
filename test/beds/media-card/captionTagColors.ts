import { captionTags } from '$test/beds/media-card/captionTags.ts';

// The `data-color` of each tag on a fanart card's caption line, in order.
export function captionTagColors(card: Element): ReadonlyArray<string | null> {
  return captionTags(card, (tag) => tag.getAttribute('data-color'));
}
