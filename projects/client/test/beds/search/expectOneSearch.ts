import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { expect } from 'vitest';

const readers = () => screen.getAllByRole('button', { name: /^Type / });
const readings = () => readers().map(({ textContent }) => textContent?.trim());

// Presses the first of the page's two SearchReaders and expects both to read what it wrote.
export async function expectOneSearch() {
  expect(readings()).toEqual([
    'Type media, recent none',
    'Type media, recent none',
  ]);

  await userEvent.click(assertDefined(readers().at(0)));

  expect(readings()).toEqual([
    'Type people, recent silo',
    'Type people, recent silo',
  ]);
}
