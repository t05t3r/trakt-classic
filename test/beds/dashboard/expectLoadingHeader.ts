import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { within } from '@testing-library/svelte';
import { expect } from 'vitest';

// A loading section is busy and keeps its titled header, with a spinner and no empty box.
export function expectLoadingHeader(region: HTMLElement, title: string) {
  const heading = within(region).getByRole('heading', { level: 2 });

  expect(region).toHaveAttribute('aria-busy', 'true');
  expect(heading).toHaveTextContent(title);
  expect(pendingSpinnerOf(heading)).not.toBeNull();
  expect(region.querySelector('.trakt-empty-state')).toBeNull();
}
