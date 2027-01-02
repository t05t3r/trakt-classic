import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import SortControls from './SortControls.svelte';
import type { SortControlsProps } from './_internal/SortControlsProps.ts';

type Sort = 'title' | 'added';

const PROPS: SortControlsProps<Sort> = {
  value: 'title',
  choices: [
    { value: 'title', label: 'Title' },
    { value: 'added', label: 'Added Date' },
  ],
  onSelect: NOOP_FN,
  facts: {
    direction: 'asc',
    isReversed: false,
    isDefault: true,
    isOneWay: false,
  },
  onReverse: NOOP_FN,
};

function renderControls(props: Partial<SortControlsProps<Sort>> = {}) {
  return renderComponent(SortControls<Sort>, { props: { ...PROPS, ...props } });
}

const button = (name: string) => screen.getByRole('button', { name });

describe('component: SortControls', () => {
  it('should name its menu Sort by and its trigger by the shown sort', async () => {
    stubClientRects();
    renderControls();

    const menu = await openMenuByClick('Sort: Title', 'Sort by');

    expect(menu).toBeInTheDocument();
  });

  it.each(['start', 'end'] as const)(
    'should align its menu to the %s when asked',
    async (align) => {
      stubClientRects();
      renderControls({ align });

      const menu = await openMenuByClick('Sort: Title', 'Sort by');

      expect(menu).toHaveAttribute('data-align', align);
    },
  );

  it.each(
    [
      {
        name: "the default sort's own direction",
        facts: { direction: 'asc', isReversed: false, isDefault: true },
        glyph: 'sort-ascending',
      },
      {
        name: "another sort's own direction",
        facts: { direction: 'desc', isReversed: false, isDefault: false },
        glyph: 'sort-descending',
      },
      {
        name: 'a sort whose own direction is descending, reversed',
        facts: { direction: 'asc', isReversed: true, isDefault: false },
        glyph: 'sort-ascending',
      },
      {
        name: 'a default that is newest first',
        facts: { direction: 'desc', isReversed: false, isDefault: true },
        glyph: 'sort-descending',
      },
      {
        name: 'a sort whose own direction is ascending, reversed',
        facts: { direction: 'desc', isReversed: true, isDefault: false },
        glyph: 'sort-descending',
      },
    ] as const,
  )(
    'should draw the direction, press it off its own and light the menu off the default, at $name',
    ({ facts, glyph }) => {
      renderControls({ facts: { ...PROPS.facts, ...facts } });

      const direction = button('Sort direction');
      expect(glyphClasses(direction)).toEqual([
        expect.stringContaining(`tabler-icon-${glyph}`),
      ]);
      expect(direction)
        .toHaveAttribute('aria-pressed', String(facts.isReversed));
      expect(isTriggerChanged('Sort: Title')).toBe(!facts.isDefault);
    },
  );

  it("should hide the direction's glyph from assistive technology", () => {
    renderControls();

    expect(button('Sort direction').querySelector('svg'))
      .toHaveAttribute('aria-hidden', 'true');
  });

  it.each(
    [
      { direction: 'asc', word: 'Ascending' },
      { direction: 'desc', word: 'Descending' },
    ] as const,
  )(
    'should say "$word" in a tooltip on a hover, under the same name, at $direction',
    async ({ direction, word }) => {
      stubClientRects();
      renderControls({ facts: { ...PROPS.facts, direction } });

      await userEvent.hover(button('Sort direction'));

      await waitFor(() =>
        expect(button('Sort direction')).toHaveAccessibleDescription(word)
      );
    },
  );

  it('should report a press of the direction', async () => {
    const onReverse = vi.fn();
    renderControls({ onReverse });

    await userEvent.click(button('Sort direction'));

    expect(onReverse).toHaveBeenCalledOnce();
  });

  describe('at an order of one direction', () => {
    const NAME = 'Sort direction, This order has one direction.';
    const ONE_WAY = { ...PROPS.facts, isOneWay: true };

    it('should block the direction, keeping its place and its glyph', () => {
      renderControls({ facts: ONE_WAY });

      const direction = button(NAME);
      expect(direction).toHaveClass('is-blocked');
      expect(direction).toHaveAttribute('aria-disabled', 'true');
      expect(direction).toHaveAttribute('aria-pressed', 'false');
      expect(follows(button('Sort: Title'), direction)).toBe(true);
      expect(glyphClasses(direction)).toEqual([
        expect.stringContaining('tabler-icon-sort-ascending'),
      ]);
    });

    it('should ignore a press and a key and keep the focus, with the reason in the tooltip', async () => {
      stubClientRects();
      const onReverse = vi.fn();
      renderControls({ facts: ONE_WAY, onReverse });

      await userEvent.click(button(NAME));
      await userEvent.keyboard('{Enter}');
      await waitNegativeClaim();

      expect(onReverse).not.toHaveBeenCalled();
      expect(button(NAME)).toHaveFocus();
      await waitFor(() =>
        expect(button(NAME))
          .toHaveAccessibleDescription('This order has one direction.')
      );
    });

    it('should keep the focused direction as another order opens it again', async () => {
      const { rerender } = renderControls({ facts: ONE_WAY });
      button(NAME).focus();

      await rerender(PROPS);

      const direction = button('Sort direction');
      expect(direction).toHaveFocus();
      expect(direction).not.toHaveClass('is-blocked');
      expect(direction).not.toHaveAttribute('aria-disabled');
    });
  });
});
