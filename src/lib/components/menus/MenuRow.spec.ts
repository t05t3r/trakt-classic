import { glyphSnippet } from '#test/beds/buttons/glyphSnippet.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { menuLabel } from '#test/beds/menus/menuLabel.ts';
import { isMenuRowChecked } from '#test/beds/subnav/isMenuRowChecked.ts';
import { paragraphSnippet } from '#test/beds/text/paragraphSnippet.ts';
import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import MenuRow from './MenuRow.svelte';

describe('component: MenuRow', () => {
  it('should render the label', () => {
    render(MenuRow, { props: { children: menuLabel } });

    expect(screen.getByText('Watchlist')).toBeVisible();
  });

  it('should cut a label that is too long with an ellipsis', () => {
    render(MenuRow, { props: { children: menuLabel } });

    expect(screen.getByText('Watchlist').parentElement)
      .toHaveClass('ellipsis');
  });

  it.each(
    [
      { checked: true, isMarked: true },
      { checked: false, isMarked: false },
      { checked: undefined, isMarked: false },
    ] as const,
  )(
    'should mark the row checked, for its colour, only when checked is true: $checked',
    ({ checked, isMarked }) => {
      const { container } = render(MenuRow, {
        props: { checked, children: menuLabel },
      });

      expect(isMenuRowChecked(container)).toBe(isMarked);
    },
  );

  it.each([true, false, undefined])(
    'should draw no glyph of its own when checked is %s',
    (checked) => {
      const { container } = render(MenuRow, {
        props: { checked, children: menuLabel },
      });

      expect(glyphClasses(container)).toEqual([]);
    },
  );

  it('should draw its glyph in the leading column, before the label', () => {
    const { container } = render(MenuRow, {
      props: { glyph: glyphSnippet, children: menuLabel },
    });

    const column = assertDefined(
      container.querySelector<HTMLElement>('.trakt-menu-glyph'),
    );
    expect(glyphClasses(column)).toEqual(['glyph']);
    expect(column).toHaveAttribute('aria-hidden', 'true');
    expect(follows(column, screen.getByText('Watchlist'))).toBe(true);
    expect(glyphClasses(container)).toEqual(['glyph']);
  });

  it('should draw no leading column without a glyph', () => {
    const { container } = render(MenuRow, {
      props: { checked: true, children: menuLabel },
    });

    expect(container.querySelector('.trakt-menu-glyph')).toBeNull();
  });

  it('should draw its end after the label, a word apart', () => {
    const { container } = render(MenuRow, {
      props: { children: menuLabel, end: paragraphSnippet('62') },
    });

    expect(follows(screen.getByText('Watchlist'), screen.getByText('62')))
      .toBe(true);
    expect(container).toHaveTextContent('Watchlist 62');
  });

  it.each(
    [
      [undefined, 'dropdown'],
      ['dropdown', 'dropdown'],
      ['nav', 'nav'],
    ] as const,
  )('should take variant %s as %s', (variant, shown) => {
    const { container } = render(MenuRow, {
      props: { variant, children: menuLabel },
    });

    expect(container.querySelector('.trakt-menu-row'))
      .toHaveAttribute('data-variant', shown);
  });

  it('should mark a checked nav row for its accent, with no check', () => {
    const { container } = render(MenuRow, {
      props: { checked: true, variant: 'nav', children: menuLabel },
    });

    expect(isMenuRowChecked(container)).toBe(true);
    expect(glyphClasses(container)).toEqual([]);
  });
});
