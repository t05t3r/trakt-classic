import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { REMOVALS } from '#test/beds/focus/REMOVALS.ts';
import { posterItem } from '#test/beds/pagination/posterItem.ts';
import { frameGridColumns } from '#test/beds/media/frameGridColumns.ts';
import { posterGrid } from '#test/beds/media/posterGrid.ts';
import { posterGridCells } from '#test/beds/media/posterGridCells.ts';
import PosterGridRetentionHost from '#test/beds/media/PosterGridRetentionHost.svelte';
import { type NumberedPoster, numberedPosters } from '#test/beds/pagination/numberedPosters.ts';
import { posterGridColumns } from '#test/beds/media/posterGridColumns.ts';
import { render, screen, waitFor, within } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import PosterGrid from './PosterGrid.svelte';
import type { PosterGridArt, PosterGridProps } from './PosterGridProps.ts';

const key = (poster: NumberedPoster) => poster.id;

const artItem = createRawSnippet((_: () => NumberedPoster, art: () => PosterGridArt) => ({
  render: () => `<span>${art() ?? 'No art'}</span>`,
}));

const trailing = createRawSnippet(() => ({
  render: () => '<a href="/shows/trending?page=2">Next page</a>',
}));

type GridProps = PosterGridProps<NumberedPoster>;

function renderGrid(
  props: Partial<Pick<GridProps, 'items' | 'item'>> &
    DistributiveOmit<GridProps, 'items' | 'key' | 'item'> = {},
) {
  const { items = numberedPosters(6), ...rest } = props;
  const { container, rerender } = render(PosterGrid<NumberedPoster>, {
    props: { items, key, item: posterItem, ...rest },
  });
  const grid = posterGrid(container);
  const cells = () => [...container.querySelectorAll('.poster-grid-cell')];

  return { grid, cells, rerender };
}

const DESKTOP_XL_PROPERTY = '--poster-grid-columns-desktop-xl';

describe('component: PosterGrid', () => {
  it('should list the items, one list item each', () => {
    renderGrid({ items: numberedPosters(3) });

    const list = screen.getByRole('list');
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((cell) => cell.textContent),
    ).toEqual(['Poster 1', 'Poster 2', 'Poster 3']);
  });

  it('should render a cell for each item, in order', () => {
    const { cells } = renderGrid({ items: numberedPosters(3) });

    expect(cells().map((cell) => cell.textContent)).toEqual(['Poster 1', 'Poster 2', 'Poster 3']);
  });

  // Safari drops the list role of a list with no markers unless it is explicit.
  it('should keep an explicit list role on the grid', () => {
    renderGrid();

    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
  });

  it("should keep each item's cell when the items reorder", async () => {
    const items = numberedPosters(3);
    const { cells, rerender } = renderGrid({ items });
    const first = screen.getByText('Poster 1').parentElement;

    await rerender({ items: items.toReversed() });

    expect(cells().at(-1)).toBe(first);
  });

  it('should mark the default phone divider and gaps', () => {
    const { grid } = renderGrid();

    expect(grid).toHaveAttribute('data-phone-divider', 'default');
    expect(grid).toHaveAttribute('data-gaps', 'default');
    expect(grid).toHaveAttribute('data-phone-gaps', 'default');
  });

  // The phone divider and the gaps are CSS keyed on these marks.
  it('should mark a grid with no phone divider and gaps only between rows', () => {
    const { grid } = renderGrid({ phoneDivider: 'none', gaps: 'rows' });

    expect(grid).toHaveAttribute('data-phone-divider', 'none');
    expect(grid).toHaveAttribute('data-gaps', 'rows');
  });

  it('should mark a grid that keeps its gutters on phones', () => {
    const { grid } = renderGrid({ phoneDivider: 'gutter' });

    expect(grid).toHaveAttribute('data-phone-divider', 'gutter');
  });

  // Stacking the rows flush on phones is CSS keyed on this mark.
  it('should mark a grid whose rows sit flush on phones', () => {
    const { grid } = renderGrid({ phoneGaps: 'none' });

    expect(grid).toHaveAttribute('data-phone-gaps', 'none');
  });

  // The line between two rows is CSS keyed on this mark.
  it('should mark a grid with a line between its rows', () => {
    const { grid } = renderGrid({ hasRowLines: true });

    expect(grid).toHaveAttribute('data-row-lines', 'true');
  });

  it('should mark no lines by default', () => {
    const { grid } = renderGrid();

    expect(grid).not.toHaveAttribute('data-row-lines');
  });

  // Hiding them on tablets is CSS keyed on this class.
  it('should mark the cells past the tablet limit', () => {
    const { cells } = renderGrid({ tabletLimit: 4 });

    expect(cells().map((cell) => cell.classList.contains('is-past-tablet-limit'))).toEqual([
      false,
      false,
      false,
      false,
      true,
      true,
    ]);
  });

  it('should mark no cell without a tablet limit', () => {
    const { cells } = renderGrid();

    expect(cells().some((cell) => cell.classList.contains('is-past-tablet-limit'))).toBe(false);
  });

  // The column counts are CSS keyed on these properties.
  it("should set the caller's column counts on the grid", () => {
    const { grid } = renderGrid({
      columns: { desktop: 5, tabletLarge: 4, tabletSmall: 3, mobile: 2 },
    });

    expect(posterGridColumns(grid)).toEqual(['5', '4', '3', '2']);
  });

  it('should set no column counts without columns', () => {
    const { grid } = renderGrid();

    expect(posterGridColumns(grid)).toEqual(['', '', '', '']);
  });

  // The column count from 1600 is CSS keyed on this property.
  it("should set the caller's column count from 1600 on the grid", () => {
    const { grid } = renderGrid({
      columns: {
        desktopXl: 6,
        desktop: 5,
        tabletLarge: 4,
        tabletSmall: 3,
        mobile: 2,
      },
    });

    expect(grid.style.getPropertyValue(DESKTOP_XL_PROPERTY)).toBe('6');
  });

  it('should set no column count from 1600 when the caller gives none', () => {
    const { grid } = renderGrid({
      columns: { desktop: 5, tabletLarge: 4, tabletSmall: 3, mobile: 2 },
    });

    expect(grid.style.getPropertyValue(DESKTOP_XL_PROPERTY)).toBe('');
  });

  // The frame's gutterless cells and their rules are CSS keyed on this mark.
  it('should mark the frame variant', () => {
    const { grid } = renderGrid({ variant: 'frame' });

    expect(grid).toHaveAttribute('data-variant', 'frame');
  });

  it('should mark no variant without one', () => {
    const { grid } = renderGrid();

    expect(grid).not.toHaveAttribute('data-variant');
  });

  describe('frame variant', () => {
    it('should lay the cells in 4, 3, 3, 2 and 1 columns with no phone divider', () => {
      const { grid } = renderGrid({ variant: 'frame', art: 'fanart' });

      expect(frameGridColumns(grid)).toEqual(['4', '3', '3', '2', '1']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });

    it("should keep the frame's columns and no phone divider over the caller's and fanart's", () => {
      const { grid } = renderGrid({
        variant: 'frame',
        art: 'fanart',
        columns: { desktop: 5, tabletLarge: 4, tabletSmall: 3, mobile: 2 },
        phoneDivider: 'default',
      });

      expect(frameGridColumns(grid)).toEqual(['4', '3', '3', '2', '1']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });

    // With no count set, the CSS takes the global poster column counts.
    it('should set no column counts and no phone divider without art', () => {
      const { grid } = renderGrid({ variant: 'frame' });

      expect(frameGridColumns(grid)).toEqual(['', '', '', '', '']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });
  });

  describe('hero pair', () => {
    const heroes = (cells: Element[]) => cells.map((cell) => cell.classList.contains('is-hero'));

    // The hero tracks and spans are CSS keyed on these marks.
    it('should mark the grid and its first two cells only', () => {
      const { grid, cells } = renderGrid({
        variant: 'frame',
        hasHeroPair: true,
      });

      expect(grid).toHaveAttribute('data-hero');
      expect(heroes(cells())).toEqual([true, true, false, false, false, false]);
    });

    it('should mark no hero without the hero pair', () => {
      const { grid, cells } = renderGrid({ variant: 'frame' });

      expect(grid).not.toHaveAttribute('data-hero');
      expect(heroes(cells()).some(Boolean)).toBe(false);
    });

    it('should make the third card a hero, in its own cell, when the second leaves', async () => {
      const items = numberedPosters(4);
      const { cells, rerender } = renderGrid({
        items,
        variant: 'frame',
        hasHeroPair: true,
      });
      const third = cells().at(2);

      await rerender({ items: items.filter(({ id }) => id !== 2) });

      expect(cells().at(1)).toBe(third);
      expect(heroes(cells())).toEqual([true, true, false]);
    });
  });

  describe('trailing cell', () => {
    it('should render the trailing cell last, after every card', () => {
      const { grid } = renderGrid({
        items: numberedPosters(3),
        variant: 'frame',
        trailing,
      });

      const last = assertDefined(grid.querySelector<HTMLElement>(':scope > li:last-child'));
      expect(last).toHaveClass('poster-grid-trailing');
      expect(within(last).getByRole('link', { name: 'Next page' })).toBeInTheDocument();
    });

    // Its full width and its rules are CSS keyed on this class, outside the cells' rules.
    it('should keep the trailing cell out of the cards', () => {
      const { grid, cells } = renderGrid({
        items: numberedPosters(3),
        variant: 'frame',
        trailing,
      });

      expect(posterGridCells(grid)).toHaveLength(3);
      expect(cells()).toHaveLength(3);
    });

    it('should render no trailing cell without one', () => {
      const { grid } = renderGrid({ variant: 'frame' });

      expect(grid.querySelector('.poster-grid-trailing')).toBeNull();
    });
  });

  describe('a leaving card', () => {
    const LEAVINGS = [
      { leaving: 2, scenario: 'the third card when the second leaves' },
      {
        leaving: 4,
        scenario: 'the card before the last, not the trailing cell, when the last leaves',
      },
    ];

    it.each(
      LEAVINGS.flatMap(({ leaving, scenario }) =>
        REMOVALS.map(({ removal, emulate }) => [scenario, removal, leaving, emulate] as const),
      ),
    )(
      'should hand the focus to %s, where removal %s',
      async (_scenario, _removal, leaving, emulate) => {
        const items = numberedPosters(4);
        const { rerender } = render(PosterGridRetentionHost, {
          props: { items },
        });
        const card = screen.getByRole('button', { name: `Poster ${leaving}` });
        emulate();

        card.focus();
        await rerender({ items: items.filter(({ id }) => id !== leaving) });

        await waitFor(() => expect(screen.getByRole('button', { name: 'Poster 3' })).toHaveFocus());
      },
    );
  });

  describe('fanart art', () => {
    it('should lay the cells in 4, 3, 2 and 1 columns with no phone divider', () => {
      const { grid } = renderGrid({ art: 'fanart' });

      expect(posterGridColumns(grid)).toEqual(['4', '3', '2', '1']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });

    it("should keep fanart's columns and no phone divider over the caller's", () => {
      const { grid } = renderGrid({
        art: 'fanart',
        columns: { desktop: 5, tabletLarge: 4, tabletSmall: 3, mobile: 2 },
        phoneDivider: 'default',
      });

      expect(posterGridColumns(grid)).toEqual(['4', '3', '2', '1']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });

    it('should hand each item the art', () => {
      const { cells } = renderGrid({
        items: numberedPosters(2),
        art: 'fanart',
        item: artItem,
      });

      expect(cells().map((cell) => cell.textContent)).toEqual(['fanart', 'fanart']);
    });

    it('should hand each item no art without it', () => {
      const { cells } = renderGrid({
        items: numberedPosters(2),
        item: artItem,
      });

      expect(cells().map((cell) => cell.textContent)).toEqual(['No art', 'No art']);
    });
  });
});
