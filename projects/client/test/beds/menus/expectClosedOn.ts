import { waitFor } from '@testing-library/svelte';
import { expect } from 'vitest';

// The focus must be on the target as soon as the layer is gone, so only the close is waited on.
export async function expectClosedOn(
  layer: () => Element | null,
  target: () => HTMLElement | Promise<HTMLElement>,
) {
  await waitFor(() => expect(layer()).not.toBeInTheDocument());
  expect(await target()).toHaveFocus();
}
