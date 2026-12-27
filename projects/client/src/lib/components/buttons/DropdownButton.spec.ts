import { glyphSnippet } from '$test/beds/buttons/glyphSnippet.ts';
import { menuLabel } from '$test/beds/menus/menuLabel.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DropdownButton from './DropdownButton.svelte';

const button = (name: string) => screen.getByRole('button', { name });

// Each look with the props it requires, named Watchlist over the `menuLabel` children.
const LOOKS = {
  default: {},
  icon: { variant: 'icon', label: 'Watchlist' },
  title: { variant: 'title', label: 'Watchlist' },
} as const;

const VARIANTS = ['default', 'icon', 'title'] as const;

describe('component: DropdownButton', () => {
  it.each([
    { prefix: undefined, count: undefined, name: 'Watchlist' },
    { prefix: 'List:', count: undefined, name: 'List: Watchlist' },
    { prefix: undefined, count: 62, name: 'Watchlist 62' },
    { prefix: 'List:', count: 62, name: 'List: Watchlist 62' },
    { prefix: 'List:', count: 0, name: 'List: Watchlist 0' },
  ])(
    'should be named by its text alone, here "$name"',
    ({ prefix, count, name }) => {
      render(DropdownButton, { props: { prefix, count, children: menuLabel } });

      expect(button(name)).toHaveTextContent(new RegExp(`^${name}$`));
      expect(button(name)).not.toHaveAttribute('aria-label');
    },
  );

  it.each(['icon', 'title', 'field'] as const)(
    'should be named by its label and show its children in the %s look',
    (variant) => {
      render(DropdownButton, {
        props: { variant, label: 'List: Watchlist', children: menuLabel },
      });

      expect(button('List: Watchlist')).toHaveTextContent(/^Watchlist$/);
    },
  );

  it('should spread the rest of its props on the button', async () => {
    const onclick = vi.fn();
    render(DropdownButton, {
      props: { onclick, 'aria-haspopup': 'menu', children: menuLabel },
    });

    await userEvent.click(button('Watchlist'));

    expect(onclick).toHaveBeenCalledOnce();
    expect(button('Watchlist')).toHaveAttribute('aria-haspopup', 'menu');
  });

  it.each(VARIANTS)(
    'should keep its own class, name and type over spread props in the %s look',
    (variant) => {
      // Shaped like the untyped trigger props a `Menu` spreads.
      const triggerProps: Record<string, unknown> = {
        class: 'other',
        'aria-label': 'Other',
        type: 'submit',
      };
      render(DropdownButton, {
        props: { ...LOOKS[variant], children: menuLabel, ...triggerProps },
      });

      expect(button('Watchlist')).toHaveClass('trakt-dropdown-button');
      expect(button('Watchlist')).not.toHaveClass('other');
      expect(button('Watchlist')).toHaveAttribute('type', 'button');
    },
  );

  it.each([
    { variant: 'default' as const, glyph: 'caret-down-filled' },
    { variant: 'icon' as const, glyph: 'caret-down-filled' },
    { variant: 'title' as const, glyph: 'chevron-down' },
  ])(
    'should end with a $glyph hidden from assistive technology in the $variant look',
    ({ variant, glyph }) => {
      render(DropdownButton, {
        props: { ...LOOKS[variant], children: menuLabel },
      });

      const caret = button('Watchlist').lastElementChild;

      expect(caret).toHaveClass(`tabler-icon-${glyph}`);
      expect(caret).toHaveAttribute('aria-hidden', 'true');
    },
  );

  it.each(
    VARIANTS.flatMap((variant) =>
      [true, false].map((expanded) => ({ variant, expanded }))
    ),
  )(
    'should turn its caret up only on its own aria-expanded, here $expanded in the $variant look',
    ({ variant, expanded }) => {
      render(DropdownButton, {
        props: {
          ...LOOKS[variant],
          'aria-expanded': expanded,
          children: menuLabel,
        },
      });

      const caret = button('Watchlist').lastElementChild;

      expect(caret).toHaveClass('trakt-icon-expander');
      // The expander turns up under the selector this matches.
      expect(caret?.closest("[aria-expanded='true']")).toBe(
        expanded ? button('Watchlist') : null,
      );
    },
  );

  it.each([true, false])(
    'should fade by a state of its own while inert, here %s',
    (isInert) => {
      render(DropdownButton, {
        props: {
          variant: 'field',
          label: 'Watchlist',
          isInert,
          children: menuLabel,
        },
      });

      expect(button('Watchlist').classList.contains('is-inert')).toBe(isInert);
    },
  );

  it("should draw its glyph in a menu row's glyph column, before its text", () => {
    render(DropdownButton, {
      props: { glyph: glyphSnippet, children: menuLabel },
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
      render(DropdownButton, { props: { selected, children: menuLabel } });

      expect(button('Watchlist').classList.contains('is-selected')).toBe(
        isSelected,
      );
    },
  );

  it.each(VARIANTS)('should take the %s look', (variant) => {
    render(DropdownButton, {
      props: { ...LOOKS[variant], children: menuLabel },
    });

    expect(button('Watchlist')).toHaveAttribute('data-variant', variant);
  });

  it.each([
    { variant: 'default' as const, wraps: false },
    { variant: 'icon' as const, wraps: false },
    { variant: 'title' as const, wraps: true },
  ])(
    'should let its text wrap only in the title look, here $variant',
    ({ variant, wraps }) => {
      render(DropdownButton, {
        props: { ...LOOKS[variant], children: menuLabel },
      });

      expect(button('Watchlist').classList.contains('no-wrap')).toBe(!wraps);
    },
  );
});
