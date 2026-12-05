import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { glyphClasses } from '$test/beds/menus/glyphClasses.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { openMenuFromKeyboard } from '$test/beds/menus/openMenuFromKeyboard.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { readCheckedMenuRow } from '$test/beds/menus/readCheckedMenuRow.ts';
import { readMenuRows } from '$test/beds/menus/readMenuRows.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import WatchedFilterMenu from './WatchedFilterMenu.svelte';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  tabletSmallAndBelow: WELL_KNOWN_MEDIA_QUERY.tabletSmallAndBelow,
});

const trigger = () => screen.getByRole('button', { name: 'Filters' });
const openMenu = () => openMenuByClick('Filters', 'Filters');

beforeEach(() => {
  stubClientRects();
  setLayout('desktop');
});

describe('component: WatchedFilterMenu', () => {
  it('should show the outline eye and a caret on a trigger named Filters by default', () => {
    render(WatchedFilterMenu, {
      props: { value: null, onValueChange: vi.fn() },
    });

    expect(glyphClasses(trigger())).toEqual([
      expect.stringMatching(/tabler-icon-eye(?!-)/),
      expect.stringContaining('tabler-icon-chevron-down'),
    ]);
  });

  it('should show the filled eye when asked for it', () => {
    render(WatchedFilterMenu, {
      props: { value: null, onValueChange: vi.fn(), glyph: 'filled' },
    });

    expect(glyphClasses(trigger())).toEqual([
      expect.stringContaining('tabler-icon-eye-filled'),
      expect.stringContaining('tabler-icon-chevron-down'),
    ]);
  });

  it('should read as off while no filter is set', () => {
    const { container } = render(WatchedFilterMenu, {
      props: { value: null, onValueChange: vi.fn() },
    });

    expect(trigger()).not.toHaveClass('is-selected');
    const eye = container.querySelector('.trakt-struck-glyph');
    expect(eye).not.toHaveClass('is-struck');
  });

  it.each(['fade', 'hide'] as const)(
    'should read as selected and strike the eye while %s is set',
    (value) => {
      const { container } = render(WatchedFilterMenu, {
        props: { value, onValueChange: vi.fn() },
      });

      expect(trigger()).toHaveClass('is-selected');
      const eye = container.querySelector('.trakt-struck-glyph');
      expect(eye).toHaveClass('is-struck');
    },
  );

  it('should offer Fade watched and Hide watched, checking the set one', async () => {
    render(WatchedFilterMenu, {
      props: { value: 'hide', onValueChange: vi.fn() },
    });
    await openMenu();

    expect(readMenuRows('menuitemradio'))
      .toEqual(['Fade watched', 'Hide watched']);
    expect(readCheckedMenuRow()).toBe('Hide watched');
  });

  it('should report the filter it selects', async () => {
    const onValueChange = vi.fn();
    render(WatchedFilterMenu, { props: { value: 'fade', onValueChange } });
    await openMenu();

    await pickMenuRadio('Hide watched');

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith('hide');
  });

  it('should report no filter when the set one is selected again', async () => {
    const onValueChange = vi.fn();
    render(WatchedFilterMenu, { props: { value: 'fade', onValueChange } });

    await openMenuFromKeyboard(trigger(), 'Fade watched');
    await userEvent.keyboard('{Enter}');

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(null);
    await waitFor(() => expect(trigger()).toHaveFocus());
  });

  it.each([
    { layout: 'desktop' as const, align: 'start' },
    { layout: 'tabletSmallAndBelow' as const, align: 'end' },
  ])(
    'should align its menu to the $align at $layout',
    async ({ layout, align }) => {
      setLayout(layout);
      render(WatchedFilterMenu, {
        props: { value: null, onValueChange: vi.fn() },
      });

      const menu = await openMenu();

      expect(menu).toHaveAttribute('data-align', align);
    },
  );

  it.each(['desktop', 'tabletSmallAndBelow'] as const)(
    'should align its menu to the end at %s when aligned to the end',
    async (layout) => {
      setLayout(layout);
      render(WatchedFilterMenu, {
        props: { value: null, onValueChange: vi.fn(), align: 'end' },
      });

      const menu = await openMenu();

      expect(menu).toHaveAttribute('data-align', 'end');
    },
  );
});
