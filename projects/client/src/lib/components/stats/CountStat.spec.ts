import { readHint } from '$lib/components/tooltip/hint.svelte.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { countStat } from '$test/beds/stats/countStat.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import IconFile from '@tabler/icons-svelte/icons/file';
import { render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import CountStat from './CountStat.svelte';

describe('component: CountStat', () => {
  it('should show the value', () => {
    render(CountStat, {
      props: { icon: IconFile, value: '1,190', label: 'Items' },
    });

    expect(screen.getByText('1,190')).toBeInTheDocument();
  });

  it('should read the label after the value', () => {
    const { container } = render(CountStat, {
      props: { icon: IconFile, value: '250', label: 'Items' },
    });

    expect(container).toHaveTextContent(/^250 Items$/);
  });

  it('should show the label in a tooltip on a hover', async () => {
    stubClientRects();
    renderComponent(CountStat, {
      props: { icon: IconFile, value: '250', label: 'Items' },
    });
    const stat = countStat('Items');

    await userEvent.hover(stat);

    await waitFor(() => expect(stat).toHaveAccessibleDescription('Items'));
    expect(stat).not.toHaveAttribute('title');
  });

  it("should show the under-count as the tooltip's dimmer line", async () => {
    stubClientRects();
    renderComponent(CountStat, {
      props: {
        icon: IconFile,
        value: '69%',
        label: 'Watched',
        underCount: '545 / 783 items',
      },
    });

    expect(await hoverTooltipLines(countStat('Watched')))
      .toEqual(['Watched', '545 / 783 items']);
  });

  it('should add no tab stop', async () => {
    render(CountStat, {
      props: { icon: IconFile, value: '250', label: 'Items' },
    });

    await userEvent.tab();

    expect(document.body).toHaveFocus();
  });

  it('should render a snippet value', () => {
    const value = createRawSnippet(() => ({
      render: () => '<time>4h 12m</time>',
    }));

    const { container } = render(CountStat, {
      props: { icon: IconFile, value, label: 'Runtime' },
    });

    expect(container.querySelector('time')).toHaveTextContent('4h 12m');
  });

  it('should draw the default glyph without a size', () => {
    const { container } = render(CountStat, {
      props: { icon: IconFile, value: '250', label: 'Items' },
    });

    expect(container.querySelector('.trakt-count-stat'))
      .not.toHaveAttribute('data-size');
  });

  it('should draw the large glyph at size lg', () => {
    const { container } = render(CountStat, {
      props: { icon: IconFile, value: '69%', label: 'Watched', size: 'lg' },
    });

    expect(container.querySelector('.trakt-count-stat'))
      .toHaveAttribute('data-size', 'lg');
  });

  it('should read the under-count after the label', () => {
    const { container } = render(CountStat, {
      props: {
        icon: IconFile,
        value: '69%',
        label: 'Watched',
        underCount: '545 / 783 items',
      },
    });

    expect(container).toHaveTextContent(/^69% Watched 545 \/ 783 items$/);
  });

  it('should leave the under-count out without one', () => {
    const { container } = render(CountStat, {
      props: { icon: IconFile, value: '250', label: 'Items' },
    });

    expect(container.querySelector('.count-stat-under-count')).toBeNull();
  });

  it.each(['wide', 'tablet', 'always'] as const)(
    'should mark the label shown %s when asked',
    (labelShown) => {
      const { container } = render(CountStat, {
        props: { icon: IconFile, value: '250', label: 'Items', labelShown },
      });

      expect(container.querySelector('.trakt-count-stat'))
        .toHaveAttribute('data-label', labelShown);
    },
  );

  it('should leave the label unmarked by default', () => {
    const { container } = render(CountStat, {
      props: { icon: IconFile, value: '250', label: 'Items' },
    });

    expect(container.querySelector('.trakt-count-stat'))
      .not.toHaveAttribute('data-label');
  });

  it('should hide the glyph from assistive technology', () => {
    const { container } = render(CountStat, {
      props: { icon: IconFile, value: '250', label: 'Items' },
    });

    expect(container.querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('should draw a glyph snippet, given the glyph class, in place of an icon', () => {
    const glyph = createRawSnippet((className: () => string) => ({
      render: () => `<svg class="${className()}" aria-hidden="true"></svg>`,
    }));

    const { container } = render(CountStat, {
      props: { glyph, value: '8 / 12', label: 'watched' },
    });

    expect(container.querySelectorAll('svg')).toHaveLength(1);
    expect(container.querySelector('svg')).toHaveClass('count-stat-glyph');
  });

  it('should render no button without a toggle', () => {
    render(CountStat, {
      props: { icon: IconFile, value: '250', label: 'Items' },
    });

    expect(screen.queryByRole('button')).toBeNull();
    expect(countStat('Items')).not.toHaveAttribute('aria-pressed');
    expect(countStat('Items')).not.toHaveAttribute('aria-busy');
  });

  describe('as a toggle', () => {
    const TOGGLE = {
      icon: IconFile,
      value: '801',
      label: 'Likes',
      hint: 'Like list',
    };

    it('should be a button named by its value and label, not pressed by default', () => {
      render(CountStat, { props: { ...TOGGLE, onToggle: vi.fn() } });

      const toggle = screen.getByRole('button', { name: '801 Likes' });
      expect(toggle).toHaveAttribute('type', 'button');
      expect(toggle).toHaveAttribute('aria-pressed', 'false');
      expect(toggle).toHaveAttribute('aria-busy', 'false');
      expect(toggle).toHaveAttribute('aria-disabled', 'false');
      expect(toggle).not.toHaveAttribute('aria-label');
    });

    it('should read as pressed when pressed', () => {
      render(CountStat, {
        props: { ...TOGGLE, pressed: true, onToggle: vi.fn() },
      });

      expect(screen.getByRole('button', { name: '801 Likes' }))
        .toHaveAttribute('aria-pressed', 'true');
    });

    it('should call its toggle on a press', async () => {
      const onToggle = vi.fn();
      render(CountStat, { props: { ...TOGGLE, onToggle } });

      await userEvent.click(screen.getByRole('button', { name: '801 Likes' }));

      expect(onToggle).toHaveBeenCalledTimes(1);
    });

    it('should ignore a press and read as disabled while inert', async () => {
      const onToggle = vi.fn();
      render(CountStat, { props: { ...TOGGLE, isInert: true, onToggle } });
      const toggle = screen.getByRole('button', { name: '801 Likes' });

      await userEvent.click(toggle);

      expect(toggle).toHaveAttribute('aria-disabled', 'true');
      expect(onToggle).not.toHaveBeenCalled();
    });

    it('should take a tab stop', async () => {
      render(CountStat, { props: { ...TOGGLE, onToggle: vi.fn() } });

      await userEvent.tab();

      expect(screen.getByRole('button', { name: '801 Likes' })).toHaveFocus();
    });

    it('should show its hint as the tooltip of the button', async () => {
      stubClientRects();
      renderComponent(CountStat, { props: { ...TOGGLE, onToggle: vi.fn() } });

      expect(
        await hoverTooltipLines(
          screen.getByRole('button', { name: '801 Likes' }),
        ),
      ).toEqual(['Like list']);
    });

    it('should read as busy, a spinner in place of its glyph, while busy', () => {
      render(CountStat, {
        props: { ...TOGGLE, busy: true, onToggle: vi.fn() },
      });

      const toggle = screen.getByRole('button', { name: '801 Likes' });
      expect(toggle).toHaveAttribute('aria-busy', 'true');
      expect(pendingSpinnerOf(toggle)).not.toBeNull();
      expect(toggle.querySelectorAll('svg')).toHaveLength(1);
    });

    it('should draw its glyph and no spinner while not busy', () => {
      render(CountStat, { props: { ...TOGGLE, onToggle: vi.fn() } });

      const toggle = screen.getByRole('button', { name: '801 Likes' });
      expect(pendingSpinnerOf(toggle)).toBeNull();
      expect(glyphClasses(toggle)).toEqual([
        expect.stringContaining('tabler-icon-file'),
      ]);
    });
  });

  describe('the row variant', () => {
    it('should mark the stat, its label shown at every width', () => {
      const { container } = render(CountStat, {
        props: {
          icon: IconFile,
          value: '8',
          label: 'plays',
          variant: 'row',
        },
      });

      const stat = container.querySelector('.trakt-count-stat');
      expect(stat).toHaveAttribute('data-variant', 'row');
      expect(stat).toHaveAttribute('data-label', 'always');
      expect(container).toHaveTextContent(/^8 plays$/);
    });

    it('should mark its label shown from tablet up when asked', () => {
      const { container } = render(CountStat, {
        props: {
          icon: IconFile,
          value: '8',
          label: 'plays',
          variant: 'row',
          labelShown: 'tablet',
        },
      });

      expect(container.querySelector('.trakt-count-stat'))
        .toHaveAttribute('data-label', 'tablet');
    });

    it('should show its hint in the tooltip, in place of the label', async () => {
      stubClientRects();
      renderComponent(CountStat, {
        props: {
          icon: IconFile,
          value: '8 / 12',
          label: 'watched',
          hint: 'Episodes watched',
          variant: 'row',
        },
      });

      expect(await hoverTooltipLines(countStat('watched')))
        .toEqual(['Episodes watched']);
    });

    it('should render a snippet hint as the tooltip', async () => {
      stubClientRects();
      const hint = createRawSnippet(() => ({
        render: () => '<div><p>Time left</p><p>3 episodes</p></div>',
      }));
      renderComponent(CountStat, {
        props: {
          icon: IconFile,
          value: '2h 36m',
          label: 'left',
          hint,
          variant: 'row',
        },
      });

      expect(await hoverTooltipLines(countStat('left')))
        .toEqual(['Time left', '3 episodes']);
    });

    it('should show no tooltip without a hint', () => {
      render(CountStat, {
        props: { icon: IconFile, value: '8', label: 'plays', variant: 'row' },
      });

      expect(readHint(countStat('plays'))).toBeUndefined();
    });
  });
});
