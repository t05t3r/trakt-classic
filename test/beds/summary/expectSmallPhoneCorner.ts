import { screen, waitFor } from '@testing-library/svelte';
import { expect } from 'vitest';

// Heretic's poster is drawn twice, the phone's first, and jsdom hides neither.
export async function expectSmallPhoneCorner(): Promise<void> {
  await waitFor(() =>
    expect(
      screen
        .getAllByRole('img', { name: 'Your rating: 10' })
        .map((corner) => corner.getAttribute('data-size')),
    ).toEqual(['sm', null]),
  );
}
