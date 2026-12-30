import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import PanelSortControls from './PanelSortControls.svelte';

describe('section: PanelSortControls', () => {
  it.each(
    [
      { props: {}, expected: 'end' },
      { props: { align: 'start' }, expected: 'start' },
    ] as const,
  )(
    'should align its menu to the $expected in the row with $props',
    async ({ props, expected }) => {
      stubClientRects();
      render(PanelSortControls<'rank'>, {
        props: {
          value: 'rank',
          choices: [{ value: 'rank', label: 'Rank' }],
          onSelect: NOOP_FN,
          facts: {
            direction: 'asc',
            isReversed: false,
            isDefault: true,
            isOneWay: false,
          },
          onReverse: NOOP_FN,
          ...props,
        },
      });

      const menu = await openMenuByClick('Sort: Rank', 'Sort by');

      expect(menu).toHaveAttribute('data-align', expected);
    },
  );
});
