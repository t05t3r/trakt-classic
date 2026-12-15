import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import { render, screen } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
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
  pressed: false,
  onReverse: NOOP_FN,
};

const toggles = createRawSnippet(() => ({
  render: () => '<button type="button">Eye</button>',
}));

function renderControls(props: Partial<SortControlsProps<Sort>> = {}) {
  return render(SortControls<Sort>, { props: { ...PROPS, ...props } });
}

const button = (name: string) => screen.getByRole('button', { name });

describe('component: SortControls', () => {
  it('should name its menu Sort by and its trigger by the shown sort', async () => {
    stubClientRects();
    renderControls();

    const menu = await openMenuByClick('Sort by: Title', 'Sort by');

    expect(menu).toBeInTheDocument();
  });

  it('should group the direction and the toggles apart from the sort menu', () => {
    renderControls({ toggles });

    const group = button('Direction').closest('.toolbar-toggles');

    expect(group).toContainElement(button('Eye'));
    expect(group).not.toContainElement(button('Sort by: Title'));
  });

  it('should render the toggles after the direction', () => {
    renderControls({ toggles });

    expect(follows(button('Direction'), button('Eye'))).toBe(true);
  });

  it.each([
    { pressed: false, glyph: 'arrow-down' },
    { pressed: true, glyph: 'arrow-up' },
  ])(
    'should point its arrow $glyph while pressed is $pressed',
    ({ pressed, glyph }) => {
      renderControls({ pressed });

      expect(button('Direction'))
        .toHaveAttribute('aria-pressed', String(pressed));
      expect(glyphClasses(button('Direction'))).toEqual([
        expect.stringContaining(`tabler-icon-${glyph}`),
      ]);
    },
  );

  it('should hide its arrow from assistive technology', () => {
    renderControls();

    expect(button('Direction').querySelector('svg')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('should report a press of the direction', async () => {
    const onReverse = vi.fn();
    renderControls({ onReverse });

    await userEvent.click(button('Direction'));

    expect(onReverse).toHaveBeenCalledOnce();
  });

  it.each([
    { font: undefined, expected: 'body' },
    { font: 'heading' as const, expected: 'heading' },
  ])(
    'should set the sort menu in the $expected font for a font of $font',
    ({ font, expected }) => {
      renderControls({ font });

      expect(button('Sort by: Title')).toHaveAttribute('data-font', expected);
    },
  );

  it.each([true, false])(
    'should draw the sort menu in the accent while changed is %s',
    (changed) => {
      renderControls({ changed });

      expect(isTriggerChanged('Sort by: Title')).toBe(changed);
    },
  );
});
