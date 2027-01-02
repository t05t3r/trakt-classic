import { applyTerm } from '#test/beds/forms/applyTerm.ts';
import { expectOneReplace } from '#test/beds/url/expectOneReplace.ts';
import { lastReplace } from '#test/beds/url/lastReplace.ts';
import { waitFor } from '@testing-library/svelte';
import { expect } from 'vitest';

// Applies "silo" in the title filter, whose one replace then lands on `url`.
export async function expectTermReplaces(url: string): Promise<void> {
  await applyTerm('Filter by title', 'silo');

  await waitFor(() => expectOneReplace());
  expect(lastReplace()).toBe(url);
}
