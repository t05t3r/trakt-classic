import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { screen } from '@testing-library/svelte';
import { expect } from 'vitest';

// The title filter stands outside the gear's panel, so its term leaves the gear undotted.
export function expectTermShown(term: string): void {
  expect(screen.getByRole('button', { name: `Filter by title: ${term}` }))
    .toBeInTheDocument();
  expect(isGearDotted()).toBe(false);
}
