import { tick } from 'svelte';

// Waits for Svelte to apply the pending state, so the element is scrolled from where that state leaves it.
export async function scrollIntoViewAfterTick(element: Element | Nil) {
  await tick();
  element?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}
