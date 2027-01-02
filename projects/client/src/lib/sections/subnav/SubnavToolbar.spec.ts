import HintHost from '$lib/components/tooltip/HintHost.svelte';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { buttonSnippet } from '$test/beds/buttons/buttonSnippet.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { emulateFocusVisible } from '$test/beds/focus/emulateFocusVisible.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { openMenuFromKeyboard } from '$test/beds/menus/openMenuFromKeyboard.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { isGearDotted } from '$test/beds/subnav/isGearDotted.ts';
import { isTriggerChanged } from '$test/beds/subnav/isTriggerChanged.ts';
import SubnavToolbarHost from '$test/beds/subnav/SubnavToolbarHost.svelte';
import { render, screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { type ComponentProps, createRawSnippet } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import SubnavToolbar from './SubnavToolbar.svelte';
import type { SubnavToolbarProps } from './SubnavToolbarProps.ts';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  tablet: WELL_KNOWN_MEDIA_QUERY.tabletSmallAndBelow,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const slot = (text: string) =>
  createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

const statsOf = createRawSnippet((figures: () => string) => ({
  render: () => `<span>${figures()}</span>`,
}));

const SLOTS = {
  start: slot('Start'),
  figures: 'Stats',
  stats: statsOf,
  options: slot('Options'),
  end: slot('End'),
};

function renderToolbar(overrides: Partial<SubnavToolbarProps<string>> = {}) {
  return render(SubnavToolbar<string>, {
    props: { ...SLOTS, ...overrides },
  });
}

function renderHost(props: ComponentProps<typeof SubnavToolbarHost> = {}) {
  return render(SubnavToolbarHost, { props });
}

const root = (container: HTMLElement) =>
  container.querySelector('.trakt-subnav-toolbar');
const row = (container: HTMLElement) =>
  container.querySelector('.trakt-options-row');
const button = (name: string) => screen.getByRole('button', { name });
const gear = () => button('Options');
const panel = () => assertDefined(controlledBy(gear()));
const genreMenu = () => button('Genre: All Genres');
const isOpen = () => gear().getAttribute('aria-expanded') === 'true';
const isMenuOpen = (name: string) =>
  screen.queryByRole('menu', { name }) !== null;
const blurFocused = () => {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }
};

describe('section: SubnavToolbar', () => {
  beforeEach(() => {
    stubClientRects();
    setLayout('desktop');
  });

  describe('slots', () => {
    it('should render the stats, then the start and the options, then the end', () => {
      const { container } = renderToolbar();

      expect(root(container)).toHaveTextContent(/^Stats Start Options End$/);
    });

    it('should render only the stats and the start when no other slot is given', () => {
      const { container } = renderToolbar({
        options: undefined,
        end: undefined,
      });

      expect(root(container)).toHaveTextContent(/^Stats Start$/);
    });

    it('should mark the toolbar as having a start when it is given one', () => {
      const { container } = renderToolbar();

      expect(row(container)).toHaveClass('has-start');
    });
  });

  describe('the fold', () => {
    const FOLDED = ['.trakt-options-row', '.toolbar-stats'];
    const foldedParts = (container: HTMLElement) =>
      FOLDED.filter((part) =>
        container.querySelector(part)?.classList.contains('is-folded')
      );

    it.each(
      [
        { layout: 'mobile', foldAt: undefined, isFolded: true },
        { layout: 'tablet', foldAt: undefined, isFolded: false },
        { layout: 'tablet', foldAt: 'tabletSmallAndBelow', isFolded: true },
        { layout: 'desktop', foldAt: 'tabletSmallAndBelow', isFolded: false },
      ] as const,
    )(
      'should read folded $isFolded, row and stats alike, at $layout with foldAt $foldAt',
      ({ layout, foldAt, isFolded }) => {
        setLayout(layout);
        const { container } = renderToolbar({ foldAt });

        expect(foldedParts(container)).toEqual(isFolded ? FOLDED : []);
      },
    );

    it('should have the stats follow the row under a drawn toolbar', async () => {
      const { container } = renderToolbar();

      setLayout('mobile');
      await waitFor(() => expect(foldedParts(container)).toEqual(FOLDED));

      setLayout('desktop');
      await waitFor(() => expect(foldedParts(container)).toEqual([]));
    });
  });

  describe('the stats', () => {
    it('should render no stats while their figures are unknown', () => {
      const { container } = renderToolbar({ figures: undefined });

      expect(root(container)).toHaveTextContent(/^Start Options End$/);
    });

    it('should keep the stats box while their figures are unknown', () => {
      const { container } = renderToolbar({ figures: undefined });

      expect(container.querySelector('.toolbar-stats')?.childElementCount)
        .toBe(0);
    });

    it('should render the stats with their figures once known', async () => {
      const { container, rerender } = renderToolbar({ figures: undefined });

      await rerender({ figures: '12 Items' });

      expect(container.querySelector('.toolbar-stats'))
        .toHaveTextContent(/^12 Items$/);
    });

    it('should keep the last figures, beside the spinner, while new ones are unknown', async () => {
      const { container, rerender } = renderHost({ figures: '12 Items' });

      await rerender({ figures: null, host: { loading: true } });

      expect(container.querySelector('.toolbar-stats'))
        .toHaveTextContent(/^12 Items$/);
      expect(pendingSpinnerOf(container)).not.toBeNull();
    });

    it('should replace the last figures once the new ones are known', async () => {
      const { container, rerender } = renderHost({ figures: '12 Items' });
      await rerender({ figures: null });

      await rerender({ figures: '30 Items' });

      expect(container.querySelector('.toolbar-stats'))
        .toHaveTextContent(/^30 Items$/);
    });
  });

  describe('without a start', () => {
    it('should render no gear and no panel, so no options, beside the stats and the end', () => {
      const { container } = renderToolbar({ start: undefined });

      expect(screen.queryByRole('button', { name: 'Options' })).toBeNull();
      expect(container.querySelector('.toolbar-panel')).toBeNull();
      expect(root(container)).toHaveTextContent(/^Stats End$/);
    });

    it('should leave the toolbar unmarked, which puts the stats at the end of the row', () => {
      const { container } = renderToolbar({ start: undefined });

      expect(row(container)).not.toHaveClass('has-start');
    });

    it.each(
      [
        { name: 'nothing follows them', props: { end: undefined }, last: true },
        { name: 'the end follows them', props: {}, last: false },
        {
          name: 'nothing but the spinner shows beside them',
          props: { end: undefined, host: { loading: true } },
          last: true,
        },
      ] as const,
    )('should close the row with the stats only when $name', ({
      props,
      last,
    }) => {
      const { container } = renderToolbar({ start: undefined, ...props });

      const closing = row(container)?.lastElementChild;
      expect(closing?.firstElementChild?.classList.contains('toolbar-stats'))
        .toBe(last);
    });
  });

  describe('once its start leaves', () => {
    const CONTROLS = {
      start: buttonSnippet('Language'),
      options: buttonSnippet('Sort'),
      end: buttonSnippet('Add'),
    };

    it.each(['Language', 'Sort', 'Options'])(
      'should take the focus that %s held',
      async (name) => {
        const { container, rerender } = renderToolbar(CONTROLS);
        button(name).focus();

        await rerender({ start: undefined });

        expect(screen.queryByRole('button', { name })).toBeNull();
        expect(row(container)).toHaveFocus();
      },
    );

    it('should take the focus that an open menu of its start held', async () => {
      const { container, rerender } = renderHost();
      await openMenuFromKeyboard(genreMenu(), 'All Genres');

      await rerender({ hasStart: false });

      await waitFor(() => expect(row(container)).toHaveFocus());
    });

    it('should leave the focus on a control that stays', async () => {
      const { rerender } = renderToolbar(CONTROLS);
      button('Add').focus();

      await rerender({ start: undefined });

      expect(button('Add')).toHaveFocus();
    });

    it('should leave the focus alone that was not in the toolbar', async () => {
      const { rerender } = renderToolbar(CONTROLS);

      await rerender({ start: undefined });

      expect(document.body).toHaveFocus();
    });
  });

  describe('a pinned control', () => {
    const SIDES = ['start', 'end'] as const;
    const pinnedAt = (foldedSide: 'start' | 'end') => ({
      pinned: { control: buttonSnippet('Pinned'), foldedSide },
    });

    it.each(SIDES)(
      'should stand last in the start block on wider screens, whose phone side is the %s',
      (side) => {
        const { container } = renderToolbar(pinnedAt(side));

        expect(container.querySelector('.toolbar-start'))
          .toHaveTextContent(/^Start Pinned$/);
        expect(root(container))
          .toHaveTextContent(/^Stats Start Pinned Options End$/);
      },
    );

    it('should lead the row on phones, out of the panel, for the start side', () => {
      setLayout('mobile');
      const { container } = renderToolbar(pinnedAt('start'));

      expect(panel()).toHaveTextContent(/^Start Options$/);
      expect(root(container))
        .toHaveTextContent(/^Pinned Stats Start Options End$/);
      expect(button('Pinned').closest('.toolbar-pinned'))
        .toHaveAttribute('data-side', 'start');
    });

    it('should lead the end block on phones, out of the panel, for the end side', () => {
      setLayout('mobile');
      const { container } = renderToolbar(pinnedAt('end'));

      expect(panel()).toHaveTextContent(/^Start Options$/);
      expect(container.querySelector('.toolbar-end'))
        .toHaveTextContent(/^Pinned End$/);
      expect(button('Pinned').closest('.toolbar-pinned'))
        .toHaveAttribute('data-side', 'end');
    });

    it('should make the end block of its own on phones when no end is given', () => {
      setLayout('mobile');
      const { container } = renderToolbar({
        ...pinnedAt('end'),
        end: undefined,
      });

      expect(container.querySelector('.toolbar-end'))
        .toHaveTextContent(/^Pinned$/);
    });

    it.each(SIDES)(
      'should follow the fold under a drawn toolbar, one copy at a time, from the %s side',
      async (side) => {
        const { container } = renderToolbar(pinnedAt(side));

        setLayout('mobile');
        await waitFor(() =>
          expect(panel()).not.toContainElement(button('Pinned'))
        );
        setLayout('desktop');

        await waitFor(() =>
          expect(container.querySelector('.toolbar-start'))
            .toContainElement(button('Pinned'))
        );
      },
    );

    describe('without a start', () => {
      it('should stand in the start block on wider screens, with no gear and no options', () => {
        const { container } = renderToolbar({
          ...pinnedAt('start'),
          start: undefined,
        });

        expect(screen.queryByRole('button', { name: 'Options' })).toBeNull();
        expect(container.querySelector('.toolbar-start'))
          .toHaveTextContent(/^Pinned$/);
        expect(root(container)).toHaveTextContent(/^Stats Pinned End$/);
      });

      it('should mark the toolbar as having a start on wider screens, which it fills', () => {
        const { container } = renderToolbar({
          ...pinnedAt('start'),
          start: undefined,
        });

        expect(row(container)).toHaveClass('has-start');
      });

      it('should stay in the row on phones, with no gear and no panel', () => {
        setLayout('mobile');
        const { container } = renderToolbar({
          ...pinnedAt('start'),
          start: undefined,
        });

        expect(screen.queryByRole('button', { name: 'Options' })).toBeNull();
        expect(container.querySelector('.toolbar-panel')).toBeNull();
        expect(root(container)).toHaveTextContent(/^Pinned Stats End$/);
      });
    });

    it.each(
      [
        { layout: 'desktop', side: 'start' },
        { layout: 'mobile', side: 'start' },
        { layout: 'mobile', side: 'end' },
      ] as const,
    )(
      'should keep the focus as the start leaves and comes back, at $layout on the $side side',
      async ({ layout, side }) => {
        setLayout(layout);
        const { rerender } = renderToolbar(pinnedAt(side));
        button('Pinned').focus();

        await rerender({ start: undefined });
        expect(button('Pinned')).toHaveFocus();

        await rerender({ start: SLOTS.start });
        expect(button('Pinned')).toHaveFocus();
      },
    );
  });

  describe('the panel', () => {
    it('should hold the start, then the options, under the panel id', () => {
      const { container } = renderToolbar();

      expect(container.querySelector('.toolbar-panel'))
        .toHaveTextContent(/^Start Options$/);
    });

    it('should hold neither the stats nor the end', () => {
      renderHost();

      expect(panel()).not.toContainElement(button('Stats'));
      expect(panel()).not.toContainElement(button('End'));
    });

    it('should mark the panel open while the gear holds it open', async () => {
      renderHost();
      expect(panel().classList.contains('is-open')).toBe(false);

      await userEvent.click(gear());

      expect(panel().classList.contains('is-open')).toBe(true);
    });
  });

  describe('the gear', () => {
    it('should control the panel, closed at first', () => {
      renderHost();

      expect(panel()).toContainElement(genreMenu());
      expect(gear()).toHaveAttribute('aria-expanded', 'false');
    });

    it('should open and close the panel', async () => {
      renderHost();

      await userEvent.click(gear());
      expect(gear()).toHaveAttribute('aria-expanded', 'true');

      await userEvent.click(gear());
      expect(gear()).toHaveAttribute('aria-expanded', 'false');
    });

    it("should move the focus to the panel's first control when it opens the panel", async () => {
      renderHost();

      await userEvent.click(gear());

      expect(genreMenu()).toHaveFocus();
    });

    it('should keep the focus when it closes the panel', async () => {
      renderHost();

      await userEvent.click(gear());
      await userEvent.click(gear());

      expect(gear()).toHaveFocus();
    });

    it('should lead the open panel, which leads the end, in the Tab order', async () => {
      renderHost();
      await userEvent.click(gear());
      blurFocused();

      for (
        const name of [
          'Outside',
          'Stats',
          'Options',
          'Genre: All Genres',
          'View: Watched',
          'Sort: Rank',
          'Sort direction',
          'End',
        ]
      ) {
        await userEvent.tab();
        expect(button(name)).toHaveFocus();
      }
    });
  });

  describe('Escape', () => {
    it('should close the open panel and return the focus to the gear', async () => {
      renderHost();

      await userEvent.click(gear());
      await userEvent.keyboard('{Escape}');

      expect(isOpen()).toBe(false);
      expect(gear()).toHaveFocus();
    });

    it('should close the panel with nothing focused', async () => {
      renderHost();

      await userEvent.click(gear());
      blurFocused();
      expect(document.activeElement).toBe(document.body);
      await userEvent.keyboard('{Escape}');

      expect(isOpen()).toBe(false);
      expect(gear()).toHaveFocus();
    });

    it('should leave the panel open from a focused element outside the toolbar without a scope', async () => {
      renderHost();

      await userEvent.click(gear());
      button('Outside').focus();
      await userEvent.keyboard('{Escape}');
      await waitNegativeClaim();

      expect(isOpen()).toBe(true);
      expect(button('Outside')).toHaveFocus();
    });

    it('should close only the menu in the panel it was pressed in', async () => {
      renderHost();

      await userEvent.click(gear());
      await openMenuFromKeyboard(genreMenu(), 'All Genres');
      await userEvent.keyboard('{Escape}');

      await waitFor(() => expect(isMenuOpen('Genre')).toBe(false));
      expect(isOpen()).toBe(true);
      expect(genreMenu()).toHaveFocus();
    });

    it('should close the panel at once from a control whose tooltip is open', async () => {
      emulateFocusVisible();
      render(HintHost);
      renderHost();

      await userEvent.click(gear());
      await userEvent.keyboard('{Shift}');
      const direction = button('Sort direction');
      direction.focus();
      await waitFor(() => expect(direction).toHaveAccessibleDescription());
      await userEvent.keyboard('{Escape}');

      expect(isOpen()).toBe(false);
      expect(gear()).toHaveFocus();
      expect(direction).not.toHaveAttribute('aria-describedby');
    });

    it('should not move the focus while the panel is closed', async () => {
      renderHost();

      button('Outside').focus();
      await userEvent.keyboard('{Escape}');
      await waitNegativeClaim();

      expect(button('Outside')).toHaveFocus();
    });
  });

  it('should leave the panel open on a click outside it', async () => {
    renderHost();

    await userEvent.click(gear());
    await userEvent.click(button('Outside'));
    await waitNegativeClaim();

    expect(isOpen()).toBe(true);
  });

  describe('a choice in the panel', () => {
    it('should close the panel and return the focus to the gear', async () => {
      const onGenre = vi.fn();
      renderHost({ onGenre });

      await userEvent.click(gear());
      await openMenuFromKeyboard(genreMenu(), 'All Genres');
      await userEvent.keyboard('{ArrowDown}{Enter}');

      await waitFor(() => expect(isMenuOpen('Genre')).toBe(false));
      await waitNegativeClaim();
      expect(onGenre).toHaveBeenCalledExactlyOnceWith('action');
      expect(isOpen()).toBe(false);
      expect(gear()).toHaveFocus();
    });

    it.each(
      [
        { genre: 'action', row: 'All Genres', written: 'all' },
        { genre: 'all', row: 'Drama', written: 'drama' },
      ] as const,
    )(
      "should write the params' value of the $row row",
      async ({ genre, row, written }) => {
        const onGenre = vi.fn();
        renderHost({ genre, onGenre });

        await userEvent.click(gear());
        const trigger = screen.getByRole('button', { name: /^Genre: / });
        await openMenuFromKeyboard(trigger, 'All Genres');
        await pickMenuRadio(row);

        expect(onGenre).toHaveBeenCalledExactlyOnceWith(written);
      },
    );

    it('should close the panel on a pick of the checked row, reporting the repick', async () => {
      const onGenre = vi.fn();
      const onGenreRepick = vi.fn();
      renderHost({ onGenre, onGenreRepick });

      await userEvent.click(gear());
      await openMenuFromKeyboard(genreMenu(), 'All Genres');
      await userEvent.keyboard('{Enter}');

      await waitFor(() => expect(isOpen()).toBe(false));
      expect(onGenreRepick).toHaveBeenCalledOnce();
      expect(onGenre).not.toHaveBeenCalled();
    });

    it.each([
      {
        name: 'a sort',
        press: () =>
          openMenuFromKeyboard(button('Sort: Rank'), 'Rank').then(() =>
            userEvent.keyboard('{ArrowDown}{Enter}')
          ),
      },
      {
        name: 'the current sort again',
        press: () =>
          openMenuFromKeyboard(button('Sort: Rank'), 'Rank').then(() =>
            userEvent.keyboard('{Enter}')
          ),
      },
      {
        name: 'the direction',
        press: () => userEvent.click(button('Sort direction')),
      },
    ])('should close the panel on $name', async ({ press }) => {
      renderHost();

      await userEvent.click(gear());
      await press();

      await waitFor(() => expect(isOpen()).toBe(false));
      expect(gear()).toHaveFocus();
    });

    it('should leave the panel open on a press of the blocked direction', async () => {
      const onReverse = vi.fn();
      renderHost({ isSortOneWay: true, onReverse });
      await userEvent.click(gear());

      const direction = button('Sort direction, This order has one direction.');
      await userEvent.click(direction);
      await waitNegativeClaim();

      expect(onReverse).not.toHaveBeenCalled();
      expect(isOpen()).toBe(true);
      expect(direction).toHaveFocus();
    });
  });

  describe("the sort menu's alignment", () => {
    it.each(
      [
        { layout: 'desktop', align: 'end' },
        { layout: 'mobile', align: 'start' },
      ] as const,
    )('should be to the $align at $layout', async ({ layout, align }) => {
      setLayout(layout);
      renderHost();

      const menu = await openMenuByClick('Sort: Rank', 'Sort by');

      expect(menu).toHaveAttribute('data-align', align);
    });

    it('should follow the layout under a drawn toolbar', async () => {
      renderHost();

      setLayout('mobile');
      const menu = await openMenuByClick('Sort: Rank', 'Sort by');

      expect(menu).toHaveAttribute('data-align', 'start');
    });
  });

  describe('the spinner', () => {
    it('should hold the pending spinner in the stats box while the host loads, out of the row', () => {
      const { container } = renderToolbar({ host: { loading: true } });

      const spinner = assertDefined(pendingSpinnerOf(container));
      expect(spinner.closest('.toolbar-spinner')?.parentElement)
        .toHaveClass('toolbar-stats');
    });

    it('should hold the spinner while the figures are unknown too', () => {
      const { container } = renderToolbar({
        figures: undefined,
        host: { loading: true },
      });

      expect(pendingSpinnerOf(container)?.closest('.toolbar-stats'))
        .toBeTruthy();
    });

    it('should hold no spinner while the host is not loading', () => {
      const { container } = renderToolbar();

      expect(pendingSpinnerOf(container)).toBeNull();
    });
  });

  describe('without stats', () => {
    const NO_STATS = { figures: undefined, stats: undefined };

    it('should render the start, the options and the end', () => {
      const { container } = renderToolbar(NO_STATS);

      expect(root(container)).toHaveTextContent(/^Start Options End$/);
    });

    it("should keep the stats box, which holds the host's spinner", () => {
      const { container } = renderToolbar({
        ...NO_STATS,
        host: { loading: true },
      });

      expect(pendingSpinnerOf(container)?.closest('.toolbar-stats'))
        .toBeTruthy();
    });
  });

  describe('off the default', () => {
    it('should dot no gear while every control in the panel is at its default', () => {
      renderHost();

      expect(isGearDotted()).toBe(false);
    });

    it.each(
      [
        { name: 'a choice off the All row', props: { genre: 'drama' } },
        { name: 'a changed menu', props: { isViewChanged: true } },
        { name: 'changed sort controls', props: { isSortChanged: true } },
      ] as const,
    )('should dot the gear for $name', ({ props }) => {
      renderHost(props);

      expect(isGearDotted()).toBe(true);
    });

    it('should drop the dot of a control that leaves the panel', async () => {
      const { rerender } = renderHost({ isSortChanged: true });

      await rerender({ isSortChanged: true, isSorted: false });

      expect(isGearDotted()).toBe(false);
    });

    it.each(
      [
        { genre: 'all', name: 'Genre: All Genres', isLit: false },
        { genre: 'drama', name: 'Genre: Drama', isLit: true },
      ] as const,
    )(
      'should light the trigger, with an All row, only on another choice: $name',
      ({ genre, name, isLit }) => {
        renderHost({ genre });

        expect(isTriggerChanged(name)).toBe(isLit);
      },
    );
  });
});
