import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { screen, within } from '@testing-library/svelte';

// The comments of a title have a Read more of their own, so the button is the overview's.
export async function findOverviewToggle(
  overview: string | Nil,
): Promise<HTMLElement> {
  const text = await screen.findByText(assertDefined(overview));
  const clamped = assertDefined(
    text.closest<HTMLElement>('.trakt-clamped-text'),
  );

  return within(clamped).findByRole('button', { name: 'Read more' });
}
