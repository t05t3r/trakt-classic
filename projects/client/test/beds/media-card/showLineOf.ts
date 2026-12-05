// The show line is a span first in the title's heading, so no role finds it.
export function showLineOf(card: Element): HTMLElement | null {
  return card.querySelector<HTMLElement>('.show-title');
}
