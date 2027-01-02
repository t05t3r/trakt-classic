import { describeSharedButton } from '$test/beds/buttons/describeSharedButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import IconFlag from '@tabler/icons-svelte/icons/flag';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import IconButton from './IconButton.svelte';

const NAME = 'component: IconButton';

describeSharedButton({
  name: NAME,
  renderButton: (props) =>
    renderComponent(IconButton, { props: { icon: IconFlag, ...props } }),
});

describe(NAME, () => {
  const button = () => screen.getByRole('button', { name: 'Report' });

  it('should be its icon alone, named by its label', () => {
    render(IconButton, { props: { label: 'Report', icon: IconFlag } });

    const glyph = button().querySelector('svg');

    expect(button()).toHaveAttribute('type', 'button');
    expect(button()).toHaveTextContent('');
    expect(glyph).toHaveClass('tabler-icon-flag');
    expect(glyph).toHaveAttribute('aria-hidden', 'true');
  });

  it.each(
    [
      { glyphColor: undefined, color: 'help' },
      { glyphColor: 'count', color: 'count' },
    ] as const,
  )(
    'should draw its glyph in the $color colour given $glyphColor',
    ({ glyphColor, color }) => {
      render(IconButton, {
        props: { label: 'Report', icon: IconFlag, glyphColor },
      });

      expect(button().querySelector('svg'))
        .toHaveAttribute('data-color', color);
    },
  );

  it.each([undefined, true])(
    'should show its label in a tooltip without a reason, blocked %s',
    async (blocked) => {
      stubClientRects();
      renderComponent(IconButton, {
        props: { label: 'Report', icon: IconFlag, blocked },
      });

      expect(await hoverTooltipLines(button())).toEqual(['Report']);
      expect(button()).not.toHaveAttribute('title');
    },
  );

  it('should show a tooltip of its own under the name its label gives', async () => {
    stubClientRects();
    renderComponent(IconButton, {
      props: { label: 'Report', tooltip: 'Tell Trakt', icon: IconFlag },
    });

    expect(await hoverTooltipLines(button())).toEqual(['Tell Trakt']);
  });
});
