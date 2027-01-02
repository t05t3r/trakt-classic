import { expectPanelLeft } from '$test/beds/menus/expectPanelLeft.ts';
import { placeElement } from '$test/beds/menus/placeElement.ts';
import { placeMenuTrigger } from '$test/beds/menus/placeMenuTrigger.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import HintsHost from '$test/beds/tooltip/HintsHost.svelte';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { tooltipOf } from '$test/beds/tooltip/tooltipOf.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, it } from 'vitest';

describe('component: HintTooltip', () => {
  // The tooltip is 210 wide, so its centre stands 105 after its left side.
  it.each([
    { overflowX: 'visible', part: 'the whole element', left: 95 },
    { overflowX: 'auto', part: 'the part of the element that shows', left: 20 },
  ])(
    'should centre on $part in a row whose overflow is $overflowX',
    async ({ overflowX, left }) => {
      stubClientRects();
      const { container } = render(HintsHost);
      const poster = screen.getByRole('link', { name: 'Poster' });
      placeMenuTrigger(poster, { left: 100, width: 200 });
      placeElement(container, { left: 0, width: 150 });
      container.style.overflowX = overflowX;

      await hoverTooltipLines(poster);

      await expectPanelLeft(tooltipOf(poster), left);
    },
  );
});
