import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { render } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import WatchedShareStat from './WatchedShareStat.svelte';

const sharePie = () =>
  countStat('Watched').querySelector('.trakt-share-pie .pie-share');

describe('component: WatchedShareStat', () => {
  it.each([
    { completed: 2, total: 3, text: /^66% Watched 2 \/ 3 items$/ },
    { completed: 29, total: 100, text: /^29% Watched 29 \/ 100 items$/ },
    { completed: 0, total: 0, text: /^0% Watched 0 \/ 0 items$/ },
  ])(
    'should read $completed of $total as a share rounded down, then its counts',
    ({ completed, total, text }) => {
      render(WatchedShareStat, {
        props: {
          completed,
          total,
          underCount: `${completed} / ${total} items`,
        },
      });

      expect(countStat('Watched')).toHaveTextContent(text);
    },
  );

  it("should draw the share as a pie at a toolbar stat's larger glyph size", () => {
    render(WatchedShareStat, {
      props: { completed: 5, total: 8, underCount: '5 / 8 items' },
    });

    expect(sharePie()).toHaveAttribute('stroke-dasharray', '62.5 100');
    expect(countStat('Watched')).toHaveAttribute('data-size', 'lg');
    expect(countStat('Watched').querySelectorAll('svg')).toHaveLength(1);
  });

  it('should show the counts under its name in the tooltip', async () => {
    stubClientRects();
    renderComponent(WatchedShareStat, {
      props: { completed: 5, total: 8, underCount: '5 / 8 items' },
    });

    expect(await hoverTooltipLines(countStat('Watched')))
      .toEqual(['Watched', '5 / 8 items']);
  });
});
