import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import IconAlignLeft from '@tabler/icons-svelte/icons/align-left';
import { describe, expect, it, vi } from 'vitest';
import ItemCountStat from './ItemCountStat.svelte';

const stat = () => countStat('Items');

describe('component: ItemCountStat', () => {
  it('should group the count', () => {
    render(ItemCountStat, { props: { itemCount: 1234 } });

    expect(stat()).toHaveTextContent(/^1,234 Items$/);
  });

  it('should show a count of zero', () => {
    render(ItemCountStat, { props: { itemCount: 0 } });

    expect(stat()).toHaveTextContent(/^0 Items$/);
  });

  it('should leave the count blank while it is not known', () => {
    render(ItemCountStat, { props: { itemCount: undefined } });

    expect(stat()).toHaveTextContent(/^Items$/);
  });

  it('should use the singular for one item', () => {
    render(ItemCountStat, { props: { itemCount: 1 } });

    expect(countStat('Item')).toHaveTextContent(/^1 Item$/);
  });

  it('should word the count by the unit it is given', () => {
    render(ItemCountStat, { props: { itemCount: 9, unit: 'shows' } });

    expect(countStat('shows')).toHaveTextContent(/^9 shows$/);
  });

  it('should mark the label wide only when asked', () => {
    render(ItemCountStat, { props: { itemCount: 2, labelShown: 'wide' } });

    expect(stat()).toHaveAttribute('data-label', 'wide');
  });

  it('should leave the label unmarked by default', () => {
    render(ItemCountStat, { props: { itemCount: 2 } });

    expect(stat()).not.toHaveAttribute('data-label');
  });

  it('should draw the file glyph by default', () => {
    render(ItemCountStat, { props: { itemCount: 2 } });

    expect(glyphClasses(stat())).toEqual([
      expect.stringContaining('tabler-icon-file'),
    ]);
  });

  it('should draw the glyph it is given', () => {
    render(ItemCountStat, { props: { itemCount: 2, icon: IconAlignLeft } });

    expect(glyphClasses(stat())).toEqual([
      expect.stringContaining('tabler-icon-align-left'),
    ]);
  });

  it('should draw the larger glyph when asked', () => {
    render(ItemCountStat, { props: { itemCount: 2, size: 'lg' } });

    expect(stat()).toHaveAttribute('data-size', 'lg');
  });

  it('should keep the default glyph size unmarked', () => {
    render(ItemCountStat, { props: { itemCount: 2 } });

    expect(stat()).not.toHaveAttribute('data-size');
  });

  it('should render no button without a toggle', () => {
    render(ItemCountStat, { props: { itemCount: 2 } });

    expect(screen.queryByRole('button')).toBeNull();
  });

  describe('as a toggle', () => {
    it('should pass on its toggle, pressed and busy', async () => {
      const onToggle = vi.fn();
      render(ItemCountStat, {
        props: {
          itemCount: 801,
          unit: 'likes',
          pressed: true,
          busy: true,
          onToggle,
        },
      });
      const toggle = screen.getByRole('button', { name: '801 Likes' });

      await userEvent.click(toggle);

      expect(toggle).toHaveAttribute('aria-pressed', 'true');
      expect(toggle).toHaveAttribute('aria-busy', 'true');
      expect(onToggle).toHaveBeenCalledTimes(1);
    });

    it('should pass on an inert toggle', async () => {
      const onToggle = vi.fn();
      render(ItemCountStat, {
        props: { itemCount: 801, unit: 'likes', isInert: true, onToggle },
      });
      const toggle = screen.getByRole('button', { name: '801 Likes' });

      await userEvent.click(toggle);

      expect(toggle).toHaveAttribute('aria-disabled', 'true');
      expect(onToggle).not.toHaveBeenCalled();
    });

    it('should pass on its hint as the tooltip', async () => {
      stubClientRects();
      renderComponent(ItemCountStat, {
        props: {
          itemCount: 801,
          unit: 'likes',
          hint: 'Like list',
          onToggle: vi.fn(),
        },
      });

      expect(
        await hoverTooltipLines(
          screen.getByRole('button', { name: '801 Likes' }),
        ),
      ).toEqual(['Like list']);
    });
  });
});
