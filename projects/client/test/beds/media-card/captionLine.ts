import { assertDefined } from '$lib/utils/assert/assertDefined.ts';

// A fanart card's caption line; throws when the card has none.
export function captionLine(card: Element): HTMLElement {
  return assertDefined(
    card.querySelector<HTMLElement>('.caption'),
    'No caption line on the card',
  );
}
