import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { controlledBy } from '$test/beds/dom/controlledBy.ts';
import { openMenuFromKeyboard } from '$test/beds/menus/openMenuFromKeyboard.ts';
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

const slot = (text: string) =>
  createRawSnippet(() => ({ render: () => `<span>${text}</span>` }));

const SLOTS = {
  start: slot('Start'),
  stats: slot('Stats'),
  options: slot('Options'),
  end: slot('End'),
};

function renderToolbar(overrides: Partial<SubnavToolbarProps> = {}) {
  return render(SubnavToolbar, { props: { ...SLOTS, ...overrides } });
}

function renderHost(props: ComponentProps<typeof SubnavToolbarHost> = {}) {
  return render(SubnavToolbarHost, { props });
}

const root = (container: HTMLElement) =>
  container.querySelector('.trakt-subnav-toolbar');
const spinnerOf = (container: HTMLElement) =>
  container.querySelector('.trakt-pending-spinner');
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

const follows = (first: Node, second: Node) =>
  first.compareDocumentPosition(second) === Node.DOCUMENT_POSITION_FOLLOWING;

describe('section: SubnavToolbar', () => {
  beforeEach(() => {
    stubClientRects();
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
          'Sort by: Rank',
          'Direction',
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
        await userEvent.click(screen.getByRole('menuitemradio', { name: row }));

        await waitFor(() => expect(isMenuOpen('Genre')).toBe(false));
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
          openMenuFromKeyboard(button('Sort by: Rank'), 'Rank').then(() =>
            userEvent.keyboard('{ArrowDown}{Enter}')
          ),
      },
      {
        name: 'the current sort again',
        press: () =>
          openMenuFromKeyboard(button('Sort by: Rank'), 'Rank').then(() =>
            userEvent.keyboard('{Enter}')
          ),
      },
      {
        name: 'the direction',
        press: () => userEvent.click(button('Direction')),
      },
    ])('should close the panel on $name', async ({ press }) => {
      renderHost();

      await userEvent.click(gear());
      await press();

      await waitFor(() => expect(isOpen()).toBe(false));
      expect(gear()).toHaveFocus();
    });
  });

  describe('the spinner', () => {
    it('should show the pending spinner while the host loads, after the slots', () => {
      const { container } = renderToolbar({ host: { loading: true } });

      const spinner = assertDefined(spinnerOf(container));
      expect(follows(screen.getByText('End'), spinner)).toBe(true);
    });

    it('should leave the spinner to the title bar that follows', () => {
      const { container } = renderToolbar();

      expect(spinnerOf(container)).toBeNull();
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
        { genre: 'all', name: 'Genre: All Genres', accented: false },
        { genre: 'drama', name: 'Genre: Drama', accented: true },
      ] as const,
    )(
      'should draw the trigger in the accent, with an All row, only on another choice: $name',
      ({ genre, name, accented }) => {
        renderHost({ genre });

        expect(isTriggerChanged(name)).toBe(accented);
      },
    );
  });
});
