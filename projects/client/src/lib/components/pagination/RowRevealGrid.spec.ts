import { collapsedCells } from '$test/beds/pagination/collapsedCells.ts';
import {
  type NumberedPoster,
  numberedPosters,
} from '$test/beds/pagination/numberedPosters.ts';
import { numberedRowReveal } from '$test/beds/pagination/numberedRowReveal.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { mountElement } from '$test/beds/dom/mountElement.ts';
import { blurOnMoveAndRemoval } from '$test/beds/focus/blurOnMoveAndRemoval.ts';
import { honourInert } from '$test/beds/focus/honourInert.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import MenuHost from '$test/beds/menus/MenuHost.svelte';
import { openDialogByClick } from '$test/beds/menus/openDialogByClick.ts';
import { openMenuByTouch } from '$test/beds/menus/openMenuByTouch.ts';
import { openMenuFromKeyboard } from '$test/beds/menus/openMenuFromKeyboard.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import RowRevealMenuGridHost from '$test/beds/pagination/RowRevealMenuGridHost.svelte';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet, tick } from 'svelte';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RowRevealGrid from './RowRevealGrid.svelte';

const setLayout = fakeLayouts({
  desktop: null,
  tablet: WELL_KNOWN_MEDIA_QUERY.tabletSmall,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

// Three desktop rows of six.
const EIGHTEEN_IDS = Array.from({ length: 18 }, (_, index) => index + 1);

async function renderGrid(
  { count, rowCount, variant }: {
    count: number;
    rowCount: number;
    variant?: 'posters' | 'fanart';
  },
) {
  render(RowRevealGrid<NumberedPoster>, {
    props: {
      ...numberedRowReveal({ items: numberedPosters(count) }),
      rowCount,
      variant,
    },
  });
  await screen.findByText('Poster 1');
}

const controls = createRawSnippet((poster: () => NumberedPoster) => ({
  render: () =>
    `<div><button>Watch ${poster().id}</button><button>List ${poster().id}</button></div>`,
}));

// A cell whose expanded control opens a panel of its own, not a menu, so it
// does not hold the cell once focus left it.
const openDisclosure = createRawSnippet((poster: () => NumberedPoster) => ({
  render: () =>
    `<div><button aria-expanded="true" aria-controls="panel-${poster().id}">Details ${poster().id}</button><div id="panel-${poster().id}"></div></div>`,
}));

// A grid of cells with two buttons each, whose items and rows the test sets,
// in a section that takes the focus a leaving control hands on.
async function renderFocusGrid(
  { ids, rowCount, item = controls }: {
    ids: ReadonlyArray<number>;
    rowCount: number;
    item?: typeof controls;
  },
) {
  const props = (ids: ReadonlyArray<number>, rowCount: number) => ({
    ...numberedRowReveal({ items: ids.map((id) => ({ id })), item }),
    rowCount,
  });
  const fallback = mountElement('section');
  const { rerender, unmount } = render(RowRevealGrid<NumberedPoster>, {
    props: props(ids, rowCount),
    target: fallback,
  });

  return {
    fallback,
    unmount,
    update: async (ids: ReadonlyArray<number>, nextRowCount = rowCount) => {
      await rerender(props(ids, nextRowCount));
      await tick();
    },
  };
}

// A grid whose cells each hold a real menu, or a real popover, whose ids and rows the test sets.
async function renderMenuGrid({ ids, rowCount, isPopover }: {
  ids: ReadonlyArray<number>;
  rowCount: number;
  isPopover?: boolean;
}) {
  stubClientRects();
  honourInert();
  const fallback = mountElement('section');
  const { rerender } = render(RowRevealMenuGridHost, {
    props: { ids, rowCount, isPopover },
    target: fallback,
  });

  return {
    fallback,
    update: async (ids: ReadonlyArray<number>) => {
      await rerender({ ids, rowCount, isPopover });
      await tick();
    },
  };
}

const menuOf = (id: number) =>
  screen.queryByRole('menu', { name: `Menu ${id}` });

const MOVES = [
  { move: 'drops it with no event', emulate: () => {} },
  { move: 'blurs it', emulate: blurOnMoveAndRemoval },
];

const button = (name: string) => screen.getByRole('button', { name });

const lessButton = () => screen.queryByRole('button', { name: 'less' });
const moreButton = () => screen.queryByRole('button', { name: 'more' });

describe('component: RowRevealGrid', () => {
  beforeEach(() => {
    setLayout('desktop');
  });

  it('should show only less when all three rows are open', async () => {
    await renderGrid({ count: 17, rowCount: 3 });

    expect(lessButton()).toBeInTheDocument();
    expect(moreButton()).not.toBeInTheDocument();
    expect(collapsedCells(document)).toHaveLength(0);
  });

  it('should show less and more when two of three rows are open', async () => {
    await renderGrid({ count: 18, rowCount: 2 });

    expect(lessButton()).toBeInTheDocument();
    expect(moreButton()).toBeInTheDocument();
    expect(collapsedCells(document)).toHaveLength(6);
  });

  it('should show only more when one of three rows is open', async () => {
    await renderGrid({ count: 18, rowCount: 1 });

    expect(lessButton()).not.toBeInTheDocument();
    expect(moreButton()).toBeInTheDocument();
    expect(collapsedCells(document)).toHaveLength(12);
  });

  it('should make the collapsed items inert', async () => {
    await renderGrid({ count: 18, rowCount: 2 });

    // jsdom does not reflect the inert property Svelte sets to its attribute.
    const isInert = (id: number) =>
      screen.getByText(`Poster ${id}`).closest<HTMLElement>('.row-reveal-cell')
        ?.inert;

    expect(isInert(12)).toBe(false);
    expect(isInert(13)).toBe(true);
    expect(isInert(18)).toBe(true);
  });

  it('should open a row on more and close one on less', async () => {
    // "less" scrolls its controls into view, which jsdom cannot do.
    stubScrollIntoView();
    await renderGrid({ count: 18, rowCount: 1 });

    await userEvent.click(screen.getByRole('button', { name: 'more' }));
    expect(collapsedCells(document)).toHaveLength(6);

    await userEvent.click(screen.getByRole('button', { name: 'more' }));
    expect(collapsedCells(document)).toHaveLength(0);
    expect(moreButton()).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'less' }));
    expect(collapsedCells(document)).toHaveLength(6);
  });

  it('should show no more once a short list shows every item', async () => {
    await renderGrid({ count: 8, rowCount: 1 });

    await userEvent.click(screen.getByRole('button', { name: 'more' }));

    expect(collapsedCells(document)).toHaveLength(0);
    expect(moreButton()).not.toBeInTheDocument();
    expect(lessButton()).toBeInTheDocument();
  });

  it('should show no navigator for a short list that fits one row', async () => {
    await renderGrid({ count: 5, rowCount: 1 });

    expect(lessButton()).not.toBeInTheDocument();
    expect(moreButton()).not.toBeInTheDocument();
  });

  it('should close from the rows the items fill', async () => {
    // "less" scrolls its controls into view, which jsdom cannot do.
    stubScrollIntoView();
    await renderGrid({ count: 8, rowCount: 3 });

    await userEvent.click(screen.getByRole('button', { name: 'less' }));

    expect(collapsedCells(document)).toHaveLength(2);
    expect(moreButton()).toBeInTheDocument();
  });

  it('should count the rows in tablet columns on a tablet', async () => {
    setLayout('tablet');
    await renderGrid({ count: 18, rowCount: 2 });

    expect(collapsedCells(document)).toHaveLength(10);
  });

  it('should keep the desktop count of items on a phone', async () => {
    setLayout('mobile');
    await renderGrid({ count: 18, rowCount: 2 });

    expect(collapsedCells(document)).toHaveLength(6);
  });

  // The gap above a poster grid's navigator is CSS on the grid; the phone
  // gutter and divider are CSS on the cells it hands the variant to.
  it('should mark a poster grid with its variant', async () => {
    await renderGrid({ count: 6, rowCount: 1, variant: 'posters' });
    const grid = document.querySelector('.trakt-row-reveal-grid');
    expect(grid).toHaveAttribute('data-variant', 'posters');
    expect(grid?.querySelector('.trakt-row-reveal-cells')).toHaveAttribute(
      'data-variant',
      'posters',
    );
  });

  // The phone navigator offset is CSS on the grid; the row spacing and phone
  // gutter are CSS on the cells it hands the variant to.
  it('should mark a fanart grid with its variant', async () => {
    await renderGrid({ count: 3, rowCount: 1, variant: 'fanart' });
    const grid = document.querySelector('.trakt-row-reveal-grid');
    expect(grid).toHaveAttribute('data-variant', 'fanart');
    expect(grid?.querySelector('.trakt-row-reveal-cells')).toHaveAttribute(
      'data-variant',
      'fanart',
    );
  });

  it('should leave a grid with no variant unmarked', async () => {
    await renderGrid({ count: 6, rowCount: 1 });
    const grid = document.querySelector('.trakt-row-reveal-grid');
    expect(grid).not.toHaveAttribute('data-variant');
    expect(grid?.querySelector('.trakt-row-reveal-cells')).not
      .toHaveAttribute('data-variant');
  });

  describe('focus', () => {
    it.each(MOVES)(
      'should give the focus back to a moved control, where a move $move',
      async ({ emulate }) => {
        const { update } = await renderFocusGrid({
          ids: [1, 2, 3],
          rowCount: 1,
        });
        emulate();
        button('List 1').focus();

        await update([2, 3, 1]);

        expect(button('List 1')).toHaveFocus();
      },
    );

    // jsdom keeps the focus on a control in a newly inert cell.
    it('should hand the focus on when a refetch pushes its cell into a collapsed row', async () => {
      const { fallback, update } = await renderFocusGrid({
        ids: EIGHTEEN_IDS,
        rowCount: 2,
      });
      button('Watch 12').focus();

      await update([100, ...EIGHTEEN_IDS.slice(0, 17)]);

      expect(fallback).toHaveFocus();
    });

    // Two tablet rows of four keep fewer cells open than two desktop rows of six.
    it('should hand the focus on when a resize to tablet width collapses its cell', async () => {
      const { fallback } = await renderFocusGrid({
        ids: EIGHTEEN_IDS,
        rowCount: 2,
      });
      button('Watch 10').focus();

      setLayout('tablet');
      await tick();

      expect(collapsedCells(document)).toHaveLength(10);
      expect(fallback).toHaveFocus();
    });

    it('should hand the focus on when fewer rows collapse its cell', async () => {
      const { fallback, update } = await renderFocusGrid({
        ids: EIGHTEEN_IDS,
        rowCount: 2,
      });
      button('Watch 10').focus();

      await update(EIGHTEEN_IDS, 1);

      expect(fallback).toHaveFocus();
    });

    it.each(REMOVALS)(
      'should hand the focus on when its cell leaves, where removal $removal',
      async ({ emulate }) => {
        const { fallback, update } = await renderFocusGrid({
          ids: [1, 2, 3],
          rowCount: 1,
        });
        emulate();
        button('List 2').focus();

        await update([1, 3]);

        expect(fallback).toHaveFocus();
      },
    );

    it.each(REMOVALS)(
      'should hand the focus on when the grid itself leaves, where removal $removal',
      async ({ emulate }) => {
        const { fallback, unmount } = await renderFocusGrid({
          ids: [1, 2, 3],
          rowCount: 1,
        });
        emulate();
        button('List 2').focus();

        unmount();
        await tick();

        expect(fallback).toHaveFocus();
      },
    );

    it('should hand the focus on when its cell leaves after a Tab within it', async () => {
      const { fallback, update } = await renderFocusGrid({
        ids: [1, 2, 3],
        rowCount: 1,
      });
      button('Watch 2').focus();
      await userEvent.tab();
      expect(button('List 2')).toHaveFocus();

      await update([1, 3]);

      expect(fallback).toHaveFocus();
    });

    it.each([
      { change: 'moves', ids: [2, 3, 1] },
      { change: 'removes', ids: [2, 3] },
    ])(
      'should leave the focus on the page after a blank click when a refetch $change its cell',
      async ({ ids }) => {
        const { update } = await renderFocusGrid({
          ids: [1, 2, 3],
          rowCount: 1,
        });
        button('List 1').focus();
        await userEvent.click(document.body);
        expect(document.body).toHaveFocus();

        await update(ids);

        expect(document.body).toHaveFocus();
      },
    );

    it('should leave the focus on the page after a blank click when an expanded control that opens no menu collapses', async () => {
      const { fallback, update } = await renderFocusGrid({
        ids: EIGHTEEN_IDS,
        rowCount: 2,
        item: openDisclosure,
      });
      button('Details 12').focus();
      await userEvent.click(document.body);
      expect(document.body).toHaveFocus();

      await update([100, ...EIGHTEEN_IDS.slice(0, 17)]);

      expect(collapsedCells(document)).toContain(
        button('Details 12').closest('.row-reveal-cell'),
      );
      await waitNegativeClaim();

      expect(document.body).toHaveFocus();
      expect(fallback).not.toHaveFocus();
    });

    it.each([
      { change: 'moves', ids: [2, 3, 1] },
      { change: 'removes', ids: [2, 3] },
    ])(
      'should leave the focus where it moved when a refetch $change its cell',
      async ({ ids }) => {
        const { update } = await renderFocusGrid({
          ids: [1, 2, 3],
          rowCount: 1,
        });
        button('List 1').focus();
        button('Watch 3').focus();

        await update(ids);

        expect(button('Watch 3')).toHaveFocus();
      },
    );

    it.each(REMOVALS)(
      'should hand the focus between the navigator controls at either end, where removal $removal',
      async ({ emulate }) => {
        // "less" scrolls its controls into view, which jsdom cannot do.
        stubScrollIntoView();
        await renderFocusGrid({ ids: EIGHTEEN_IDS, rowCount: 2 });
        emulate();

        button('more').focus();
        await userEvent.keyboard('{Enter}');
        expect(collapsedCells(document)).toHaveLength(0);
        expect(button('less')).toHaveFocus();

        await userEvent.keyboard('{Enter}');
        await userEvent.keyboard('{Enter}');
        expect(collapsedCells(document)).toHaveLength(12);
        expect(button('more')).toHaveFocus();
      },
    );

    it.each(REMOVALS)(
      'should hand the focus on when the navigator leaves, where removal $removal',
      async ({ emulate }) => {
        const ids = Array.from({ length: 8 }, (_, index) => index + 1);
        const { fallback, update } = await renderFocusGrid({
          ids,
          rowCount: 1,
        });
        emulate();
        button('more').focus();

        await update(ids.slice(0, 5));

        expect(moreButton()).not.toBeInTheDocument();
        expect(fallback).toHaveFocus();
      },
    );

    // Six items fill one desktop row of six and two tablet rows, four and two.
    it.each(REMOVALS)(
      'should hand the focus on when a resize removes the navigator but keeps every cell open, where removal $removal',
      async ({ emulate }) => {
        setLayout('tablet');
        const ids = Array.from({ length: 6 }, (_, index) => index + 1);
        const { fallback } = await renderFocusGrid({ ids, rowCount: 2 });
        emulate();
        button('less').focus();

        setLayout('desktop');
        await tick();

        expect(lessButton()).not.toBeInTheDocument();
        expect(collapsedCells(document)).toHaveLength(0);
        expect(fallback).toHaveFocus();
      },
    );

    // A browser blurs the trigger and runs microtasks before it focuses the menu.
    it('should hand the focus on when its cell leaves after focus reached its open menu through the page', async () => {
      const { fallback, update } = await renderMenuGrid({
        ids: [1, 2, 3],
        rowCount: 1,
      });
      button('Menu 2').focus();
      await userEvent.keyboard('{Enter}');
      button('Menu 2').blur();
      expect(document.body).toHaveFocus();
      await Promise.resolve();
      await waitFor(() =>
        expect(screen.getByRole('menuitem', { name: 'Right now 2' }))
          .toHaveFocus()
      );

      await update([1, 3]);

      expect(fallback).toHaveFocus();
    });

    it.each([
      {
        by: 'the keyboard',
        open: () => openMenuFromKeyboard(button('Menu 12'), 'Right now 12'),
      },
      {
        by: 'touch',
        open: () => openMenuByTouch(button('Menu 12'), 'Menu 12'),
      },
    ])(
      'should close a menu opened by $by when its cell collapses and hand focus to the fallback',
      async ({ open }) => {
        const { fallback, update } = await renderMenuGrid({
          ids: EIGHTEEN_IDS,
          rowCount: 2,
        });
        await open();

        await update([100, ...EIGHTEEN_IDS.slice(0, 17)]);

        await waitFor(() => expect(menuOf(12)).not.toBeInTheDocument());
        expect(button('Menu 12')).toHaveAttribute('aria-expanded', 'false');
        expect(fallback).toHaveFocus();
      },
    );

    it('should close the open popover of a collapsing cell and hand focus to the fallback', async () => {
      const { fallback, update } = await renderMenuGrid({
        ids: EIGHTEEN_IDS,
        rowCount: 2,
        isPopover: true,
      });
      await openDialogByClick('Rate 12', 'Popover 12');
      await waitFor(() => expect(button('Weak 12')).toHaveFocus());

      await update([100, ...EIGHTEEN_IDS.slice(0, 17)]);

      await waitFor(() =>
        expect(screen.queryByRole('dialog', { name: 'Popover 12' }))
          .not.toBeInTheDocument()
      );
      expect(button('Rate 12')).toHaveAttribute('aria-expanded', 'false');
      expect(fallback).toHaveFocus();
    });

    // The menu opens by touch, so the focus goes from the cell straight into it.
    it("should not treat an open menu whose trigger is outside the cell as the cell's menu", async () => {
      const { fallback, update } = await renderFocusGrid({
        ids: EIGHTEEN_IDS,
        rowCount: 2,
      });
      stubClientRects();
      render(MenuHost, { props: { onSelect: vi.fn() } });
      button('Watch 12').focus();
      const menu = await openMenuByTouch(button('Rank'), 'Sort by');

      await update([100, ...EIGHTEEN_IDS.slice(0, 17)]);
      expect(collapsedCells(document)).toContain(
        button('Watch 12').closest('.row-reveal-cell'),
      );
      await waitNegativeClaim();

      expect(menu).toBeInTheDocument();
      expect(menu.contains(document.activeElement)).toBe(true);
      expect(fallback).not.toHaveFocus();
    });
  });
});
