import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';

// The text of the tooltip a hover opens, which describes nothing, as it repeats the element's own text.
export async function hoverOwnText(element: Element): Promise<string | undefined> {
  await userEvent.hover(element);
  const tooltip = await waitFor(() =>
    assertDefined(document.querySelector('.trakt-tooltip'), 'No tooltip open'),
  );

  return tooltip.textContent?.trim();
}
