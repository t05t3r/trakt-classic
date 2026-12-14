import { fadeCells } from '$test/beds/media/fadeCells.ts';
import { expect, it } from 'vitest';

export function describeRowFade(
  render: (flags: { isFaded: boolean }) => Promise<HTMLElement>,
) {
  it.each([true, false])(
    'should mark the card faded: %s',
    async (isFaded) => {
      const container = await render({ isFaded });

      expect(fadeCells(container).at(0)?.classList.contains('is-faded'))
        .toBe(isFaded);
    },
  );
}
