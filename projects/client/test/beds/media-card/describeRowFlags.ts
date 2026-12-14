import { describeRowFade } from '$test/beds/media-card/describeRowFade.ts';
import { within } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';

type RowFlags = { isFaded: boolean; droppedAt?: Date };

export function describeRowFlags(
  card: string,
  render: (flags: RowFlags) => Promise<HTMLElement>,
) {
  describe('row flags', () => {
    describeRowFade(render);

    it("should badge the card with its row's dropped date", async () => {
      const container = await render({
        isFaded: false,
        droppedAt: new Date(2026, 2, 4, 21, 5),
      });

      expect(container.querySelector(card)).toHaveClass('is-dropped');
      expect(within(container).getByRole('img', { name: /^Dropped on/ }))
        .toBeInTheDocument();
    });
  });
}
