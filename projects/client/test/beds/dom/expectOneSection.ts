import { skippedHeadings } from '$test/beds/dom/skippedHeadings.ts';
import { screen } from '@testing-library/svelte';
import { expect } from 'vitest';

// The page's one `h2` is `name`, and its headings skip no level.
export function expectOneSection(name: string): void {
  expect(skippedHeadings()).toEqual([]);
  expect(screen.getByRole('heading', { level: 2 })).toHaveAccessibleName(name);
}
