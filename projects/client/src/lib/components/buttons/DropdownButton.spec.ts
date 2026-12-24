import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { menuLabel } from '$test/beds/menus/menuLabel.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DropdownButton from './DropdownButton.svelte';

const button = (name: string) => screen.getByRole('button', { name });

describe('component: DropdownButton', () => {
  it('should be named by its label and show its children', () => {
    render(DropdownButton, {
      props: { label: 'Sort by: Watchlist', children: menuLabel },
    });

    expect(button('Sort by: Watchlist')).toHaveAttribute('type', 'button');
    expect(button('Sort by: Watchlist')).toHaveTextContent('Watchlist');
  });

  it('should spread the rest of its props on the button', async () => {
    const onclick = vi.fn();
    render(DropdownButton, {
      props: {
        label: 'Filters',
        onclick,
        'aria-haspopup': 'menu',
        children: glyphSnippet,
      },
    });

    await userEvent.click(button('Filters'));

    expect(onclick).toHaveBeenCalledOnce();
    expect(button('Filters')).toHaveAttribute('aria-haspopup', 'menu');
  });

  it('should keep its own class, label and type over spread props', () => {
    // Shaped like the untyped trigger props a `Menu` spreads.
    const triggerProps: Record<string, unknown> = {
      class: 'other',
      'aria-label': 'Other',
      type: 'submit',
    };
    render(DropdownButton, {
      props: { label: 'Filters', children: glyphSnippet, ...triggerProps },
    });

    expect(button('Filters')).toHaveClass('trakt-dropdown-button');
    expect(button('Filters')).not.toHaveClass('other');
    expect(button('Filters')).toHaveAttribute('type', 'button');
  });

  it('should end with a caret hidden from assistive technology', () => {
    render(DropdownButton, {
      props: { label: 'Filters', children: glyphSnippet },
    });

    const caret = button('Filters').lastElementChild;

    expect(caret).toHaveClass('tabler-icon-chevron-down');
    expect(caret).toHaveAttribute('aria-hidden', 'true');
  });

  it.each([true, false])(
    'should turn its caret up only on its own aria-expanded, here %s',
    (expanded) => {
      render(DropdownButton, {
        props: {
          label: 'Filters',
          'aria-expanded': expanded,
          children: glyphSnippet,
        },
      });

      const caret = button('Filters').lastElementChild;

      expect(caret).toHaveClass('trakt-icon-expander');
      // The expander turns up under the selector this matches.
      expect(caret?.closest("[aria-expanded='true']")).toBe(
        expanded ? button('Filters') : null,
      );
    },
  );

  it("should draw its glyph in a menu row's glyph column, before its label", () => {
    render(DropdownButton, {
      props: { label: 'Watchlist', glyph: glyphSnippet, children: menuLabel },
    });

    const column = button('Watchlist').querySelector('.trakt-menu-glyph');

    expect(column?.querySelector('svg')).toHaveClass('glyph');
    expect(column).toHaveAttribute('aria-hidden', 'true');
    expect(button('Watchlist').firstElementChild).toBe(column);
    expect(button('Watchlist')).toHaveTextContent(/^Watchlist$/);
  });

  it.each([
    { selected: true, isSelected: true },
    { selected: false, isSelected: false },
    { selected: undefined, isSelected: false },
  ])(
    'should read as selected only when selected is $selected',
    ({ selected, isSelected }) => {
      render(DropdownButton, {
        props: { label: 'Filters', selected, children: glyphSnippet },
      });

      expect(button('Filters').classList.contains('is-selected')).toBe(
        isSelected,
      );
    },
  );

  it.each([
    { selectedTint: undefined, expected: 'selected' },
    { selectedTint: 'selected' as const, expected: 'selected' },
    { selectedTint: 'accent' as const, expected: 'accent' },
  ])(
    'should mark tint $selectedTint as $expected',
    ({ selectedTint, expected }) => {
      render(DropdownButton, {
        props: {
          label: 'Filters',
          selected: true,
          selectedTint,
          children: glyphSnippet,
        },
      });

      expect(button('Filters'))
        .toHaveAttribute('data-selected-tint', expected);
    },
  );

  it.each([
    { variant: undefined, expected: 'default' },
    { variant: 'icon' as const, expected: 'icon' },
    { variant: 'title' as const, expected: 'title' },
  ])('should take the $expected look', ({ variant, expected }) => {
    render(DropdownButton, {
      props: { label: 'Filters', variant, children: glyphSnippet },
    });

    expect(button('Filters')).toHaveAttribute('data-variant', expected);
  });

  it.each([
    { variant: 'default' as const, wraps: false },
    { variant: 'icon' as const, wraps: false },
    { variant: 'title' as const, wraps: true },
  ])(
    'should let its label wrap only in the title look, here $variant',
    ({ variant, wraps }) => {
      render(DropdownButton, {
        props: { label: 'Type', variant, children: menuLabel },
      });

      expect(button('Type').classList.contains('no-wrap')).toBe(!wraps);
    },
  );

  it.each([
    { font: undefined, expected: 'body' },
    { font: 'body' as const, expected: 'body' },
    { font: 'heading' as const, expected: 'heading' },
  ])('should mark font $font as $expected', ({ font, expected }) => {
    render(DropdownButton, {
      props: { label: 'Sort by: Number', font, children: menuLabel },
    });

    expect(button('Sort by: Number')).toHaveAttribute('data-font', expected);
  });
});
