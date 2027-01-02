import { skippedHeadings } from '#test/beds/dom/skippedHeadings.ts';
import { screen, within } from '@testing-library/svelte';
import { expect } from 'vitest';

// Waits for the comment cards, so the check takes in headings under a section's own.
export async function expectOverviewHeading(): Promise<void> {
  const comments = await screen.findByRole('region', { name: 'Comments' });
  await within(comments).findAllByRole('heading', { level: 3 });

  expect(screen.getByRole('heading', { level: 2, name: 'Overview' }))
    .toBeInTheDocument();
  expect(skippedHeadings()).toEqual([]);
}
