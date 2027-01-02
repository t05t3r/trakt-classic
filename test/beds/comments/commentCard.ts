import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { screen } from '@testing-library/svelte';

// The card of the comment `commentResponse` built under `id`, failing when none is drawn.
export function commentCard(id: number): HTMLElement {
  return assertDefined(
    screen.getByText(`Comment ${id}`).closest<HTMLElement>('article'),
  );
}
