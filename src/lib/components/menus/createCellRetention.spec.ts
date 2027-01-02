import { mountElement } from '#test/beds/dom/mountElement.ts';
import { REMOVALS } from '#test/beds/focus/REMOVALS.ts';
import PosterGridRetentionHost from '#test/beds/media/PosterGridRetentionHost.svelte';
import { numberedPosters } from '#test/beds/pagination/numberedPosters.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it, onTestFinished, vi } from 'vitest';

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

  it.each([
    { name: 'the next card', removed: 2, neighbour: 3 },
    { name: 'the card before after the last', removed: 3, neighbour: 2 },
  ])(
    'should keep the page where it was scrolled when a card that leaves hands the focus to $name',
    async ({ removed, neighbour }) => {
      const items = numberedPosters(3);
      const { rerender } = render(PosterGridRetentionHost, {
        props: { items },
      });
      const focus = vi.spyOn(HTMLElement.prototype, 'focus');
      onTestFinished(() => void focus.mockRestore());

      screen.getByRole('button', { name: `Poster ${removed}` }).focus();
      await rerender({ items: items.filter(({ id }) => id !== removed) });

      expect(screen.getByRole('button', { name: `Poster ${neighbour}` }))
        .toHaveFocus();
      expect(focus).toHaveBeenLastCalledWith({ preventScroll: true });
    },
  );
});
