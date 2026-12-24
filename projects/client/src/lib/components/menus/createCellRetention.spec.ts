import { mountElement } from '$test/beds/dom/mountElement.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import PosterGridRetentionHost from '$test/beds/media/PosterGridRetentionHost.svelte';
import { numberedPosters } from '$test/beds/pagination/numberedPosters.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

async function removeFocusedLast(
  { emulate, fallback }: { emulate: () => void; fallback: HTMLElement },
) {
  const { rerender } = render(PosterGridRetentionHost, {
    props: { items: numberedPosters(1), fallback },
  });
  emulate();

  screen.getByRole('button', { name: 'Poster 1' }).focus();
  await rerender({ items: [], fallback });
}

describe('createCellRetention', () => {
  it.each(REMOVALS)(
    "should hand the focus to the caller's fallback when the last cell leaves, where removal $removal",
    async ({ emulate }) => {
      const fallback = mountElement('button');

      await removeFocusedLast({ emulate, fallback });

      expect(fallback).toHaveFocus();
    },
  );
});
