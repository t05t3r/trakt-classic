import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { toDiscoverCard } from '$lib/features/discover/toDiscoverCard.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { WATCHED_WEEKLY } from '$mocks/data/discover/WATCHED_WEEKLY.ts';
import { HERETIC_HIDE_TARGET } from '$mocks/data/media-actions/HERETIC_HIDE_TARGET.ts';
import { MoviesTrendingMappedMock } from '$mocks/data/movies/mapped/MoviesTrendingMappedMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { follows } from '$test/beds/dom/follows.ts';
import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import { pageMetaOf } from '$test/beds/lists/pageMetaOf.ts';
import { hideLabel } from '$test/beds/media-actions/hideLabel.ts';
import { posterCards } from '$test/beds/media/posterCards.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { screen, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import DiscoverListPage from './DiscoverListPage.svelte';
import type { DiscoverListPageProps } from './DiscoverListPageProps.ts';

const ROWS = MoviesTrendingMappedMock.map((entry) => ({
  card: toDiscoverCard({ kind: 'trending', entry }),
  isFaded: false,
}));

const PAGE_TWO = {
  prev: { href: '/movies/trending', label: 'Previous page' },
  next: { href: '/movies/trending?page=3', label: 'Next page' },
} as const;

const LAST_PAGE = {
  prev: { href: '/movies/trending?page=4', label: 'Previous page' },
  next: { href: null, label: 'Next page' },
} as const;

const PROPS: DiscoverListPageProps = {
  view: { type: 'movie', kind: 'trending' },
  meta: pageMetaOf(1234),
  status: { kind: 'ready', data: ROWS },
  emptyText: 'No titles in this list.',
  steps: PAGE_TWO,
  eye: { value: null, onValueChange: NOOP_FN },
};

function renderPage(overrides: Partial<DiscoverListPageProps> = {}) {
  return renderComponent(DiscoverListPage, {
    props: { ...PROPS, ...overrides },
  });
}

const bodyOf = (container: HTMLElement) =>
  assertDefined(container.querySelector<HTMLElement>('.trakt-discover-list'));

describe('section: DiscoverListPage', () => {
  it.each(
    [
      { type: 'show', heading: 'Shows' },
      { type: 'movie', heading: 'Movies' },
    ] as const,
  )('should head a $type list with "$heading"', ({ type, heading }) => {
    renderPage({ view: { type, kind: 'popular' } });

    expect(screen.getByRole('heading', { level: 1 }))
      .toHaveAccessibleName(heading);
  });

  it('should title the document with its title', () => {
    renderPage();

    expect(document.title).toBe('Trending movies · Trakt Classic');
  });

  it('should show the description under the heading, its counts in bold', () => {
    renderPage();

    const description = screen.getByRole('heading', { level: 2 });
    expect(description).toHaveTextContent('1,234 watchers of 190 movies!');
    expect(
      within(description).getAllByText(/^[\d,]+$/).map(({ tagName }) =>
        tagName
      ),
    ).toEqual(['B', 'B']);
  });

  it('should link the carets and the trailing cell to the pages either side on page 2', () => {
    renderPage({ steps: PAGE_TWO });

    expect(hrefsOf('Previous page')).toEqual([
      '/movies/trending',
      '/movies/trending',
    ]);
    expect(hrefsOf('Next page')).toEqual([
      '/movies/trending?page=3',
      '/movies/trending?page=3',
    ]);
  });

  it('should link no next page on the last page', () => {
    renderPage({ steps: LAST_PAGE });

    expect(hrefsOf('Previous page')).toEqual([
      '/movies/trending?page=4',
      '/movies/trending?page=4',
    ]);
    expect(hrefsOf('Next page')).toEqual([null]);
  });

  it('should link the trending, recommendations, anticipated, popular, favorited and watched lists of its type, the current one selected, keeping the eye', () => {
    renderPage({
      view: { type: 'show', kind: 'popular' },
      eye: { value: 'hide', onValueChange: NOOP_FN },
    });

    const nav = screen.getByRole('navigation', { name: 'Trakt' });
    expect(
      within(nav).getAllByRole('link').map((link) => [
        link.textContent?.trim(),
        link.getAttribute('href'),
      ]),
    ).toEqual([
      ['Trending', '/shows/trending?hide=watched'],
      ['Recommendations', '/shows/recommendations?hide=watched'],
      ['Anticipated', '/shows/anticipated?hide=watched'],
      ['Popular', '/shows/popular?hide=watched'],
      ['Favorited', '/shows/favorited/weekly?hide=watched'],
      ['Watched', '/shows/watched/weekly?hide=watched'],
    ]);
    expect(within(nav).getByRole('link', { current: 'page' }))
      .toHaveTextContent('Popular');
  });

  it('should hand a picked watched filter to its setter', async () => {
    stubClientRects();
    const onValueChange = vi.fn();
    renderPage({ eye: { value: null, onValueChange } });
    await openMenuByClick('Filters', 'Filters');

    await pickMenuRadio('Hide watched');

    expect(onValueChange).toHaveBeenCalledWith('hide');
  });

  it('should show the period menu of a period list beside the title, before the eye', () => {
    renderPage({ view: WATCHED_WEEKLY, onPeriodChange: NOOP_FN });

    const heading = screen.getByRole('heading', { level: 1 });
    const trigger = screen.getByRole('button', { name: 'Period: Last 7 Days' });
    expect(heading).not.toContainElement(trigger);
    expect(follows(heading, trigger)).toBe(true);
    expect(follows(trigger, screen.getByRole('button', { name: 'Filters' })))
      .toBe(true);
    expect(follows(trigger, screen.getByRole('heading', { level: 2 })))
      .toBe(true);
  });

  it('should hand a picked period to its setter', async () => {
    stubClientRects();
    const onPeriodChange = vi.fn();
    renderPage({ view: WATCHED_WEEKLY, onPeriodChange });
    await openMenuByClick('Period: Last 7 Days', 'Period');

    await pickMenuRadio('All Time');

    expect(onPeriodChange).toHaveBeenCalledExactlyOnceWith('all');
  });

  it.each<
    { list: string } & Pick<DiscoverListPageProps, 'view' | 'onPeriodChange'>
  >([
    {
      list: 'a list with no period',
      view: PROPS.view,
      onPeriodChange: NOOP_FN,
    },
    {
      list: 'a period list given no setter',
      view: WATCHED_WEEKLY,
      onPeriodChange: undefined,
    },
  ])('should show no period menu on $list', ({ view, onPeriodChange }) => {
    renderPage({ view, onPeriodChange });

    expect(screen.queryByRole('button', { name: /^Period/ })).toBeNull();
  });

  it('should draw each card, faded as its row says, in the frame grid with the hero pair, the page steps its last cell', () => {
    const [heretic, matrix] = ROWS;
    const { container } = renderPage({
      status: {
        kind: 'ready',
        data: [assertDefined(heretic), {
          ...assertDefined(matrix),
          isFaded: true,
        }],
      },
    });

    const grid = posterGrid(container);
    expect(grid).toHaveAttribute('data-variant', 'frame');
    expect(grid).toHaveAttribute('data-hero', 'true');
    expect(posterCards(container)).toEqual([
      { name: 'Heretic', isFaded: false },
      { name: 'The Matrix', isFaded: true },
    ]);
    expect(grid.lastElementChild).toContainElement(
      screen.getByRole('navigation', { name: 'Pagination' }),
    );
  });

  it('should give the Hide icon to each card whose row carries the recommendation to hide', async () => {
    const [heretic, matrix] = ROWS;
    renderPage({
      status: {
        kind: 'ready',
        data: [
          { ...assertDefined(heretic), hide: HERETIC_HIDE_TARGET },
          assertDefined(matrix),
        ],
      },
    });

    expect(
      await screen.findAllByRole('button', { name: /from recommendations$/ }),
    ).toEqual([
      screen.getByRole('button', { name: hideLabel('Heretic') }),
    ]);
  });

  it('should draw no trailing cell for a list with no pages', () => {
    const { container } = renderPage({ steps: undefined });

    expect(posterGridCells(container)).toHaveLength(2);
    expect(screen.queryByRole('navigation', { name: 'Pagination' }))
      .toBeNull();
    expect(screen.queryAllByRole('link', { name: 'Next page' })).toEqual([]);
  });

  it('should show the spinner and no cards while the page loads', () => {
    const { container } = renderPage({ status: { kind: 'loading' } });

    expect(pendingSpinnerOf(container)).not.toBeNull();
    expect(container.querySelector('.trakt-poster-grid')).toBeNull();
  });

  it('should show the empty box, with the text its composer gives, when the list is empty', () => {
    const { container } = renderPage({ status: { kind: 'empty' } });

    expect(screen.getByText('No titles in this list.')).toBeVisible();
    expect(pendingSpinnerOf(container)).toBeNull();
    expect(container.querySelector('.trakt-poster-grid')).toBeNull();
  });

  it('should show the error box with a retry that runs the read again, its focus held on the body', async () => {
    const retry = vi.fn();
    const { container, rerender } = renderPage({
      status: { kind: 'error', retry },
    });

    expect(screen.getByText("Couldn't load this section.")).toBeVisible();
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await rerender({ ...PROPS, status: { kind: 'loading' } });

    expect(retry).toHaveBeenCalledOnce();
    expect(bodyOf(container)).toHaveFocus();
  });

  it.each(REMOVALS)(
    "should hand the focus to the next card's first control when a card leaves, where removal $removal",
    async ({ emulate }) => {
      const { container, rerender } = renderPage();
      const [leaving, staying] = posterGridCells(container);
      const control = assertDefined(
        within(assertDefined(leaving)).getAllByRole('link').at(0),
      );
      emulate();

      control.focus();
      await rerender({
        ...PROPS,
        status: { kind: 'ready', data: ROWS.slice(1) },
      });

      expect(leaving?.isConnected).toBe(false);
      expect(within(assertDefined(staying)).getAllByRole('link').at(0))
        .toHaveFocus();
    },
  );
});
