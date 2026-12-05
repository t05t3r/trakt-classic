import { render, screen, within } from '@testing-library/svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import PosterGrid from './PosterGrid.svelte';
import type { PosterGridArt, PosterGridColumns } from './PosterGridProps.ts';

type Poster = { id: number };

function posters(count: number): Poster[] {
  return Array.from({ length: count }, (_, index) => ({ id: index + 1 }));
}

const item = createRawSnippet((poster: () => Poster) => ({
  render: () => `<span>Poster ${poster().id}</span>`,
}));

const key = (poster: Poster) => poster.id;

const artItem = createRawSnippet(
  (_: () => Poster, art: () => PosterGridArt) => ({
    render: () => `<span>${art() ?? 'No art'}</span>`,
  }),
);

function renderGrid(
  props: {
    items?: Poster[];
    phoneDivider?: 'default' | 'none';
    gaps?: 'default' | 'rows';
    phoneGaps?: 'default' | 'none';
    tabletLimit?: number;
    columns?: PosterGridColumns;
    art?: PosterGridArt;
    variant?: 'frame';
    item?: typeof artItem;
  } = {},
) {
  const { items = posters(6), ...rest } = props;
  const { container, rerender } = render(PosterGrid<Poster>, {
    props: { items, key, item, ...rest },
  });
  const grid = container.querySelector<HTMLElement>('.trakt-poster-grid');
  const cells = () => [...container.querySelectorAll('.poster-grid-cell')];

  return { grid, cells, rerender };
}

const COLUMN_PROPERTIES = [
  '--poster-grid-columns-desktop',
  '--poster-grid-columns-tablet-lg',
  '--poster-grid-columns-tablet-sm',
  '--poster-grid-columns-mobile',
];

const DESKTOP_XL_PROPERTY = '--poster-grid-columns-desktop-xl';

describe('component: PosterGrid', () => {
  it('should list the items, one list item each', () => {
    renderGrid({ items: posters(3) });

    const list = screen.getByRole('list');
    expect(
      within(list).getAllByRole('listitem').map((cell) => cell.textContent),
    )
      .toEqual(['Poster 1', 'Poster 2', 'Poster 3']);
  });

  it('should render a cell for each item, in order', () => {
    const { cells } = renderGrid({ items: posters(3) });

    expect(cells().map((cell) => cell.textContent)).toEqual([
      'Poster 1',
      'Poster 2',
      'Poster 3',
    ]);
  });

  // Safari drops the list role of a list with no markers unless it is explicit.
  it('should keep an explicit list role on the grid', () => {
    renderGrid();

    expect(screen.getByRole('list')).toHaveAttribute('role', 'list');
  });

  it("should keep each item's cell when the items reorder", async () => {
    const items = posters(3);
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

  // Stacking the rows flush on phones is CSS keyed on this mark.
  it('should mark a grid whose rows sit flush on phones', () => {
    const { grid } = renderGrid({ phoneGaps: 'none' });

    expect(grid).toHaveAttribute('data-phone-gaps', 'none');
  });

  // Hiding them on tablets is CSS keyed on this class.
  it('should mark the cells past the tablet limit', () => {
    const { cells } = renderGrid({ tabletLimit: 4 });

    expect(
      cells().map((cell) => cell.classList.contains('is-past-tablet-limit')),
    ).toEqual([false, false, false, false, true, true]);
  });

  it('should mark no cell without a tablet limit', () => {
    const { cells } = renderGrid();

    expect(
      cells().some((cell) => cell.classList.contains('is-past-tablet-limit')),
    ).toBe(false);
  });

  // The column counts are CSS keyed on these properties.
  it("should set the caller's column counts on the grid", () => {
    const { grid } = renderGrid({
      columns: { desktop: 5, tabletLarge: 4, tabletSmall: 3, mobile: 2 },
    });

    expect(
      COLUMN_PROPERTIES.map((name) => grid?.style.getPropertyValue(name)),
    ).toEqual(['5', '4', '3', '2']);
  });

  it('should set no column counts without columns', () => {
    const { grid } = renderGrid();

    expect(
      COLUMN_PROPERTIES.map((name) => grid?.style.getPropertyValue(name)),
    ).toEqual(['', '', '', '']);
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

    expect(grid?.style.getPropertyValue(DESKTOP_XL_PROPERTY)).toBe('6');
  });

  it('should set no column count from 1600 when the caller gives none', () => {
    const { grid } = renderGrid({
      columns: { desktop: 5, tabletLarge: 4, tabletSmall: 3, mobile: 2 },
    });

    expect(grid?.style.getPropertyValue(DESKTOP_XL_PROPERTY)).toBe('');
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
      const { grid } = renderGrid({ variant: 'frame' });

      expect(
        [DESKTOP_XL_PROPERTY, ...COLUMN_PROPERTIES].map((name) =>
          grid?.style.getPropertyValue(name)
        ),
      ).toEqual(['4', '3', '3', '2', '1']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });

    it("should keep the frame's columns and no phone divider over the caller's and fanart's", () => {
      const { grid } = renderGrid({
        variant: 'frame',
        art: 'fanart',
        columns: { desktop: 5, tabletLarge: 4, tabletSmall: 3, mobile: 2 },
        phoneDivider: 'default',
      });

      expect(
        [DESKTOP_XL_PROPERTY, ...COLUMN_PROPERTIES].map((name) =>
          grid?.style.getPropertyValue(name)
        ),
      ).toEqual(['4', '3', '3', '2', '1']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });
  });

  describe('fanart art', () => {
    it('should lay the cells in 4, 3, 2 and 1 columns with no phone divider', () => {
      const { grid } = renderGrid({ art: 'fanart' });

      expect(
        COLUMN_PROPERTIES.map((name) => grid?.style.getPropertyValue(name)),
      ).toEqual(['4', '3', '2', '1']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });

    it("should keep fanart's columns and no phone divider over the caller's", () => {
      const { grid } = renderGrid({
        art: 'fanart',
        columns: { desktop: 5, tabletLarge: 4, tabletSmall: 3, mobile: 2 },
        phoneDivider: 'default',
      });

      expect(
        COLUMN_PROPERTIES.map((name) => grid?.style.getPropertyValue(name)),
      ).toEqual(['4', '3', '2', '1']);
      expect(grid).toHaveAttribute('data-phone-divider', 'none');
    });

    it('should hand each item the art', () => {
      const { cells } = renderGrid({
        items: posters(2),
        art: 'fanart',
        item: artItem,
      });

      expect(cells().map((cell) => cell.textContent)).toEqual([
        'fanart',
        'fanart',
      ]);
    });

    it('should hand each item no art without it', () => {
      const { cells } = renderGrid({ items: posters(2), item: artItem });

      expect(cells().map((cell) => cell.textContent)).toEqual([
        'No art',
        'No art',
      ]);
    });
  });
});
