import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuFromKeyboard } from '$test/beds/menus/openMenuFromKeyboard.ts';
import { placeMenuTrigger } from '$test/beds/menus/placeMenuTrigger.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { readCheckedMenuCheckboxes } from '$test/beds/menus/readCheckedMenuCheckboxes.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { hoverTooltipLines } from '$test/beds/tooltip/hoverTooltipLines.ts';
import type { EyeStates } from '$lib/features/filters/EYE_STATES.ts';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, type Mock, vi } from 'vitest';
import WatchedFilterMenu from './WatchedFilterMenu.svelte';
import type { WatchedFilterMenuProps } from './WatchedFilterMenuProps.ts';

const trigger = () => screen.getByRole('button', { name: 'Fade or hide' });
const toggle = (name: string) => screen.getByRole('menuitemcheckbox', { name });

const LIVE: EyeStates = { watched: 'fade', rated: 'fade' };

// What the update sent makes of a live set that moved since the render.
const sentBy = (onChange: Mock<WatchedFilterMenuProps['onChange']>) =>
  onChange.mock.lastCall?.at(0)?.(LIVE);

function renderMenu(
  props: Partial<Omit<WatchedFilterMenuProps, 'onChange'>> = {},
) {
  const onChange = vi.fn<WatchedFilterMenuProps['onChange']>();
  const view = render(WatchedFilterMenu, {
    props: { states: {}, onChange, ...props },
  });
  return { ...view, onChange };
}

// The menu's text beside its toggles, top to bottom, and the dividers in it.
const readLines = (menu: HTMLElement) =>
  within(menu)
    .getAllByText(
      (_, element) =>
        element?.children.length === 0 &&
        !element.closest('svg, [role="menuitemcheckbox"]'),
    )
    .map((element) =>
      element.getAttribute('role') === 'separator'
        ? 'divider'
        : element.textContent?.trim()
    );

beforeEach(() => {
  stubClientRects();
});

describe('component: WatchedFilterMenu', () => {
  it('should show the outline eye and a caret on a trigger named Fade or hide by default', () => {
    renderMenu();

    expect(glyphClasses(trigger())).toEqual([
      expect.stringMatching(/tabler-icon-eye(?!-)/),
      expect.stringContaining('tabler-icon-caret-down-filled'),
    ]);
  });

  it('should show the filled eye when asked for it', () => {
    renderMenu({ glyph: 'filled' });

    expect(glyphClasses(trigger())).toEqual([
      expect.stringContaining('tabler-icon-eye-filled'),
      expect.stringContaining('tabler-icon-caret-down-filled'),
    ]);
  });

  it('should read as off while no filter is set', () => {
    const { container } = renderMenu();

    expect(trigger()).not.toHaveClass('is-selected');
    const eye = container.querySelector('.trakt-struck-glyph');
    expect(eye).not.toHaveClass('is-struck');
  });

  it.each<EyeStates>([
    { watched: 'fade' },
    { watched: 'hide' },
    { rated: 'fade' },
    { dropped: 'hide' },
    { self: 'hide' },
  ])(
    'should read as selected and strike the eye while %o is set',
    (states) => {
      const { container } = renderMenu({ states });

      expect(trigger()).toHaveClass('is-selected');
      const eye = container.querySelector('.trakt-struck-glyph');
      expect(eye).toHaveClass('is-struck');
    },
  );

  it('should show its name in a tooltip', async () => {
    renderComponent(WatchedFilterMenu, {
      props: { states: {}, onChange: vi.fn() },
    });

    expect(await hoverTooltipLines(trigger())).toEqual(['Fade or hide']);
  });

  it('should offer Show All, then a Fade and a Hide toggle for each state but Self, in order', async () => {
    renderMenu();
    await openEyeMenu();

    expect(readMenuRows()).toEqual(['Show All']);
    expect(readMenuRows('menuitemcheckbox')).toEqual([
      'Fade Watched',
      'Hide Watched',
      'Fade Partially Watched',
      'Hide Partially Watched',
      'Fade Not Watched',
      'Hide Not Watched',
      'Fade Dropped',
      'Hide Dropped',
      'Fade Watchlisted',
      'Hide Watchlisted',
      'Fade Not Watchlisted',
      'Hide Not Watchlisted',
      'Fade Rated',
      'Hide Rated',
      'Fade Not Rated',
      'Hide Not Rated',
      'Fade Released',
      'Hide Released',
      'Fade Not Released',
      'Hide Not Released',
      'Fade No Release Date',
      'Hide No Release Date',
    ]);
  });

  it.each([
    { hasSelf: false, last: [] },
    { hasSelf: true, last: ['divider', 'Self'] },
  ])(
    'should part the labels into groups under the column heads, with hasSelf $hasSelf',
    async ({ hasSelf, last }) => {
      renderMenu({ hasSelf });

      expect(readLines(await openEyeMenu())).toEqual([
        'Show All',
        'Fade',
        'Hide',
        'divider',
        'Watched',
        'Partially Watched',
        'Not Watched',
        'Dropped',
        'divider',
        'Watchlisted',
        'Not Watchlisted',
        'divider',
        'Rated',
        'Not Rated',
        'divider',
        'Released',
        'Not Released',
        'No Release Date',
        ...last,
      ]);
    },
  );

  it('should end with the toggles of Self when the page has it', async () => {
    renderMenu({ hasSelf: true });
    await openEyeMenu();

    expect(readMenuRows('menuitemcheckbox').slice(-2))
      .toEqual(['Fade Self', 'Hide Self']);
  });

  it('should draw a mirrored half disc on Fade and a struck eye on Hide', async () => {
    renderMenu();
    await openEyeMenu();

    expect(glyphClasses(toggle('Fade Watched'))).toEqual([
      expect.stringMatching(
        /(?=.*tabler-icon-contrast-filled)(?=.*trakt-icon-mirrored)/,
      ),
    ]);
    expect(glyphClasses(toggle('Hide Watched')))
      .toEqual([expect.stringContaining('tabler-icon-eye-off')]);
  });

  it('should check the toggle of each set state in its mode', async () => {
    renderMenu({ states: { rated: 'hide', watched: 'fade' } });
    await openEyeMenu();

    expect(readCheckedMenuCheckboxes()).toEqual(['Fade Watched', 'Hide Rated']);
  });

  it.each<{ press: string; doing: string; next: EyeStates }>([
    {
      press: 'Fade Dropped',
      doing: 'set',
      next: { watched: 'fade', rated: 'fade', dropped: 'fade' },
    },
    {
      press: 'Hide Dropped',
      doing: 'set',
      next: { watched: 'fade', rated: 'fade', dropped: 'hide' },
    },
    {
      press: 'Hide Watched',
      doing: 'replace',
      next: { watched: 'hide', rated: 'fade' },
    },
    { press: 'Fade Watched', doing: 'take off', next: { rated: 'fade' } },
  ])(
    'should $doing a state on a press of $press, keeping the others',
    async ({ press, next }) => {
      const { onChange } = renderMenu({ states: { watched: 'fade' } });
      await openEyeMenu();

      await pressMenuCheckbox(press);

      expect(onChange).toHaveBeenCalledOnce();
      // Strict, since a state that is off has no key.
      expect(sentBy(onChange)).toStrictEqual(next);
    },
  );

  it('should turn every state off on Show All, and stay open with the focus on it', async () => {
    const { onChange } = renderMenu({ states: { watched: 'fade' } });
    const menu = await openEyeMenu();
    const showAll = screen.getByRole('menuitem', { name: 'Show All' });

    await userEvent.click(showAll);

    expect(onChange).toHaveBeenCalledOnce();
    expect(sentBy(onChange)).toEqual({});
    expect(menu).toHaveAttribute('data-state', 'open');
    expect(showAll).toHaveFocus();
  });

  it('should leave a pressed toggle as the states it is given have it, with the focus on it', async () => {
    const { rerender } = renderMenu();
    await openEyeMenu();
    const pressed = toggle('Hide Rated');

    await pressMenuCheckbox('Hide Rated');
    expect(readCheckedMenuCheckboxes()).toEqual([]);

    await rerender({ states: { rated: 'hide' } });
    expect(readCheckedMenuCheckboxes()).toEqual(['Hide Rated']);
    expect(pressed).toHaveFocus();
  });

  it('should move through the toggles row by row, reach one by its name, and close on Escape', async () => {
    const { onChange } = renderMenu();
    await openMenuFromKeyboard(trigger(), 'Show All');

    await userEvent.keyboard('{ArrowDown}');
    expect(toggle('Fade Watched')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(toggle('Hide Watched')).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(toggle('Fade Partially Watched')).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(toggle('Hide No Release Date')).toHaveFocus();
    await userEvent.keyboard('{Home}');
    expect(screen.getByRole('menuitem', { name: 'Show All' })).toHaveFocus();
    await userEvent.keyboard('h');
    expect(toggle('Hide Watched')).toHaveFocus();
    expect(onChange).not.toHaveBeenCalled();

    await userEvent.keyboard('{Enter}');
    expect(onChange).toHaveBeenCalledOnce();
    expect(toggle('Hide Watched')).toHaveFocus();

    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
    expect(trigger()).toHaveFocus();
  });

  it('should align its menu to the end, inset by its trigger', async () => {
    renderMenu();
    placeMenuTrigger(trigger());

    const menu = await openEyeMenu();

    expect(menu).toHaveAttribute('data-align', 'end');
    expect(menu).toHaveAttribute('data-end-inset', 'true');
  });
});
