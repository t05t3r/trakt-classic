import { waitFor } from '@testing-library/svelte';
import { expect } from 'vitest';

// The element around an open panel, not the panel, carries its place.
export async function expectPanelLeft(panel: HTMLElement, left: number) {
  await waitFor(() =>
    expect(panel.parentElement?.style.transform).toMatch(
      new RegExp(`^translate\\(${left}px[,)]`),
    )
  );
}
