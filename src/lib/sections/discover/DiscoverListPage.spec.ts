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
import { pageMetaOf } from '$test/beds/lists/pageMetaOf.ts';
import { hideLabel } from '$test/beds/media-actions/hideLabel.ts';
import { frameGridColumns } from '$test/beds/media/frameGridColumns.ts';
import { posterCards } from '$test/beds/media/posterCards.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, within } from '@testing-library/svelte';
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
  eye: { states: {}, onChange: NOOP_FN },
};

function renderPage(overrides: Partial<DiscoverListPageProps> = {}) {
  return renderComponent(DiscoverListPage, {
    props: { ...PROPS, ...overrides },
  });
}

const bodyOf = (container: HTMLElement) =>
  assertDefined(container.querySelector<HTMLElement>('.trakt-frame-grid'));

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

  it('should link the trending, recommendations, anticipated, popular, favorited and watched lists of its type, the current one selected, keeping the eye and a param the page does not know', () => {
    openAt('/shows/popular?hide=watched&ref=feed');
    renderPage({ view: { type: 'show', kind: 'popular' } });

    const nav = screen.getByRole('navigation', { name: 'Trakt' });
    expect(
      within(nav).getAllByRole('link').map((link) => [
        link.textContent?.trim(),
        link.getAttribute('href'),
      ]),
    ).toEqual([
      ['Trending', '/shows/trending?hide=watched&ref=feed'],
      ['Recommendations', '/shows/recommendations?hide=watched&ref=feed'],
      ['Anticipated', '/shows/anticipated?hide=watched&ref=feed'],
      ['Popular', '/shows/popular?hide=watched&ref=feed'],
      ['Favorited', '/shows/favorited/weekly?hide=watched&ref=feed'],
      ['Watched', '/shows/watched/weekly?hide=watched&ref=feed'],
    ]);
    expect(within(nav).getByRole('link', { current: 'page' }))
      .toHaveTextContent('Popular');
  });

  it('should hand a pressed eye state to its setter', async () => {
    stubClientRects();
    const onChange = vi.fn<DiscoverListPageProps['eye']['onChange']>();
    renderPage({ eye: { states: {}, onChange } });
    await openEyeMenu();

    await pressMenuCheckbox('Hide Watched');

    expect(onChange.mock.lastCall?.at(0)?.({})).toEqual({ watched: 'hide' });
  });

  it('should show the period menu of a period list beside the title, before the eye', () => {
    renderPage({ view: WATCHED_WEEKLY, onPeriodChange: NOOP_FN });

    const heading = screen.getByRole('heading', { level: 1 });
    const trigger = screen.getByRole('button', { name: 'Period: Last 7 Days' });
    expect(heading).not.toContainElement(trigger);
    expect(follows(heading, trigger)).toBe(true);
    expect(
      follows(trigger, screen.getByRole('button', { name: 'Fade or hide' })),
    )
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

  // The column counts and the phone divider are CSS keyed on these marks.
  it('should lay the cards out in 4, 3, 3, 2 and 1 columns with no phone divider', () => {
    const { container } = renderPage();

    const grid = posterGrid(container);
    expect(frameGridColumns(grid)).toEqual(['4', '3', '3', '2', '1']);
    expect(grid).toHaveAttribute('data-phone-divider', 'none');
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

  it('should read busy only while the page loads', async () => {
    const { container, rerender } = renderPage({ status: { kind: 'loading' } });
    const busy = () => container.querySelectorAll('[aria-busy="true"]');

    expect(busy()).toHaveLength(1);

    await rerender(PROPS);

    expect(busy()).toHaveLength(0);
  });

  it('should show the empty box, with the text its composer gives, when the list is empty', () => {
    const { container } = renderPage({ status: { kind: 'empty' } });

    expect(screen.getByText('No titles in this list.')).toBeVisible();
    expect(pendingSpinnerOf(container)).toBeNull();
    expect(container.querySelector('.trakt-poster-grid')).toBeNull();
  });

  // The 10px around the box are CSS keyed on this class and this property.
  it.each([
    { box: 'empty', status: { kind: 'empty' } } as const,
    { box: 'error', status: FAILED_STATUS },
  ])('should inset the $box box by 10px', ({ status }) => {
    const { container } = renderPage({ status });

    // Not its real 10px, so a length written out in its place fails here.
    container.style.setProperty('--ni-10', '7px');
    const body = bodyOf(container);
    expect(body).toHaveClass('is-state');
    expect(getComputedStyle(body).getPropertyValue('--frame-grid-state-margin'))
      .toBe('7px');
  });
});
