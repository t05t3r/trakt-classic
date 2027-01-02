import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { glyphSnippet } from '#test/beds/buttons/glyphSnippet.ts';
import { follows } from '#test/beds/dom/follows.ts';
import { pendingSpinnerOf } from '#test/beds/feedback/pendingSpinnerOf.ts';
import { glyphClasses } from '#test/beds/menus/glyphClasses.ts';
import { menuLabel } from '#test/beds/menus/menuLabel.ts';
import { isMenuRowChecked } from '#test/beds/subnav/isMenuRowChecked.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import MenuCheckboxRow from './MenuCheckboxRow.svelte';

const row = () => screen.getByRole('checkbox', { name: 'Watchlist' });

describe('component: MenuCheckboxRow', () => {
  it('should render a button checkbox named by its label', () => {
    render(MenuCheckboxRow, {
      props: { checked: false, onToggle: vi.fn(), children: menuLabel },
    });

    expect(row()).toBeVisible();
    expect(row().tagName).toBe('BUTTON');
    expect(row()).toHaveAttribute('type', 'button');
  });

  it.each(
    [
      { checked: true, ariaChecked: 'true' },
      { checked: false, ariaChecked: 'false' },
      { checked: 'unknown', ariaChecked: 'false' },
    ] as const,
  )(
    'should read aria-checked $ariaChecked when checked is $checked',
    ({ checked, ariaChecked }) => {
      render(MenuCheckboxRow, {
        props: { checked, onToggle: vi.fn(), children: menuLabel },
      });

      expect(row()).toHaveAttribute('aria-checked', ariaChecked);
    },
  );

  it('should read as disabled while the state is unknown', () => {
    render(MenuCheckboxRow, {
      props: { checked: 'unknown', onToggle: vi.fn(), children: menuLabel },
    });

    expect(row()).toHaveAttribute('aria-disabled', 'true');
  });

  it.each([true, false])(
    'should not read as disabled when checked is %s',
    (checked) => {
      render(MenuCheckboxRow, {
        props: { checked, onToggle: vi.fn(), children: menuLabel },
      });

      expect(row()).not.toHaveAttribute('aria-disabled');
    },
  );

  it.each(
    [
      { checked: true, shown: 'the check', glyph: ['tabler-icon-check'] },
      { checked: false, shown: 'no glyph', glyph: [] },
    ] as const,
  )(
    'should show $shown in the check slot when checked is $checked',
    ({ checked, glyph }) => {
      const { container } = render(MenuCheckboxRow, {
        props: { checked, onToggle: vi.fn(), children: menuLabel },
      });

      expect(glyphClasses(container)).toEqual(
        glyph.map((name) => expect.stringContaining(name)),
      );
    },
  );

  it('should show only the pending spinner in the check slot when checked is unknown', () => {
    const { container } = render(MenuCheckboxRow, {
      props: { checked: 'unknown', onToggle: vi.fn(), children: menuLabel },
    });

    expect(glyphClasses(container)).toHaveLength(1);
    expect(pendingSpinnerOf(container)).not.toBeNull();
  });

  it.each([true, 'unknown'] as const)(
    'should seat the glyph of checked %s after the label, hidden from assistive technology',
    (checked) => {
      const { container } = render(MenuCheckboxRow, {
        props: { checked, onToggle: vi.fn(), children: menuLabel },
      });

      const glyph = assertDefined(container.querySelector('svg'));
      expect(follows(screen.getByText('Watchlist'), glyph)).toBe(true);
      expect(glyph.closest('[aria-hidden="true"]')).not.toBeNull();
    },
  );

  it.each(
    [
      { checked: true, isMarked: true },
      { checked: 'unknown', isMarked: false },
      { checked: false, isMarked: false },
    ] as const,
  )(
    'should mark its row selected only when checked is true: $checked',
    ({ checked, isMarked }) => {
      const { container } = render(MenuCheckboxRow, {
        props: { checked, onToggle: vi.fn(), children: menuLabel },
      });

      expect(isMenuRowChecked(container)).toBe(isMarked);
    },
  );

  it('should draw its glyph before the label, out of its name', () => {
    const { container } = render(MenuCheckboxRow, {
      props: {
        checked: false,
        onToggle: vi.fn(),
        glyph: glyphSnippet,
        children: menuLabel,
      },
    });

    const column = assertDefined(
      container.querySelector<HTMLElement>('.trakt-menu-glyph'),
    );
    expect(glyphClasses(column)).toEqual(['glyph']);
    expect(row()).toContainElement(column);
    expect(follows(column, screen.getByText('Watchlist'))).toBe(true);
  });

  it('should toggle on click', async () => {
    const onToggle = vi.fn();
    render(MenuCheckboxRow, {
      props: { checked: false, onToggle, children: menuLabel },
    });

    await userEvent.click(row());

    expect(onToggle).toHaveBeenCalledOnce();
  });

  describe('with the button role', () => {
    const pressable = () => screen.getByRole('button', { name: 'Watchlist' });

    it.each(
      [
        { checked: true, ariaPressed: 'true' },
        { checked: false, ariaPressed: 'false' },
      ] as const,
    )(
      'should read aria-pressed $ariaPressed when checked is $checked',
      ({ checked, ariaPressed }) => {
        render(MenuCheckboxRow, {
          props: {
            role: 'button',
            checked,
            onToggle: vi.fn(),
            children: menuLabel,
          },
        });

        expect(pressable()).toHaveAttribute('aria-pressed', ariaPressed);
      },
    );

    it('should carry no role and no aria-checked', () => {
      render(MenuCheckboxRow, {
        props: {
          role: 'button',
          checked: true,
          onToggle: vi.fn(),
          children: menuLabel,
        },
      });

      expect(pressable()).not.toHaveAttribute('role');
      expect(pressable()).not.toHaveAttribute('aria-checked');
    });

    it('should mark a pressed row by its colour alone, with no check', () => {
      const { container } = render(MenuCheckboxRow, {
        props: {
          role: 'button',
          checked: true,
          onToggle: vi.fn(),
          children: menuLabel,
        },
      });

      expect(isMenuRowChecked(container)).toBe(true);
      expect(glyphClasses(container)).toEqual([]);
    });
  });

  it('should keep the checkbox role and no aria-pressed by default', () => {
    render(MenuCheckboxRow, {
      props: { checked: true, onToggle: vi.fn(), children: menuLabel },
    });

    expect(row()).toHaveAttribute('role', 'checkbox');
    expect(row()).toHaveAttribute('aria-checked', 'true');
    expect(row()).not.toHaveAttribute('aria-pressed');
  });

  it.each([
    { name: 'Enter', key: '{Enter}' },
    { name: 'Space', key: ' ' },
  ])('should toggle on $name', async ({ key }) => {
    const onToggle = vi.fn();
    render(MenuCheckboxRow, {
      props: { checked: true, onToggle, children: menuLabel },
    });

    row().focus();
    await userEvent.keyboard(key);

    expect(onToggle).toHaveBeenCalledOnce();
  });
});
