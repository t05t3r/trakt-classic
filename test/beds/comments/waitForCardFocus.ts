import { waitFor } from '@testing-library/svelte';
import { expect } from 'vitest';
import { commentCard } from './commentCard.ts';

// Waits until the card of the comment under `id`, or a control on it, holds the focus.
export async function waitForCardFocus(id: number): Promise<void> {
  await waitFor(() =>
    expect(document.activeElement?.closest('article')).toBe(commentCard(id))
  );
}
