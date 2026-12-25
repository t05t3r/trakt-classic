import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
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
  facts: { direction: 'asc', isReversed: false, isDefault: true },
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
      renderControls({ facts });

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

  it("should show the direction button's name in a tooltip on a hover", async () => {
    stubClientRects();
    renderControls();

    await userEvent.hover(button('Sort direction'));

    await waitFor(() =>
      expect(button('Sort direction'))
        .toHaveAccessibleDescription('Sort direction')
    );
  });

  it('should report a press of the direction', async () => {
    const onReverse = vi.fn();
    renderControls({ onReverse });

    await userEvent.click(button('Sort direction'));

    expect(onReverse).toHaveBeenCalledOnce();
  });
});
