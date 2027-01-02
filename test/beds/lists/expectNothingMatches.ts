import { countStatTexts } from '$test/beds/stats/countStatTexts.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { expect } from 'vitest';

// The list page's stats: the three a filter leaves at zero, then the `others` no filter moves.
export async function expectNothingMatches(
  container: HTMLElement,
  others: ReadonlyArray<string> = [],
): Promise<void> {
  expect(await screen.findByText('Nothing matches these filters.'))
    .toBeVisible();
  await waitFor(() =>
    expect(countStatTexts(container)).toEqual([
      '0% Watched 0 / 0 items',
      '0m Runtime',
      '0 Items',
      ...others,
    ])
  );
}
