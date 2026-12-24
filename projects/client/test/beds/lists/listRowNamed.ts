import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { screen } from '@testing-library/svelte';

// The list row whose level-3 heading is `name`, failing when none holds it.
export function listRowNamed(name: string): HTMLElement {
  return assertDefined(
    screen.getByRole('heading', { level: 3, name })
      .closest<HTMLElement>('.trakt-list-row'),
  );
}
