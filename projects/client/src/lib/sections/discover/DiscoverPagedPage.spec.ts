import { goto } from '$app/navigation';
import { resolve } from '$app/paths';
import { DISCOVER_LISTS } from '$mocks/data/discover/DISCOVER_LISTS.ts';
import { WATCHED_WEEKLY } from '$mocks/data/discover/WATCHED_WEEKLY.ts';
import { MOVIE_TRENDING_URL } from '$mocks/data/movies/MOVIE_TRENDING_URL.ts';
import { MOVIE_WATCHED_URL } from '$mocks/data/movies/MOVIE_WATCHED_URL.ts';
import { MoviesTrendingResponseMock } from '$mocks/data/movies/response/MoviesTrendingResponseMock.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { posterCardNames } from '$test/beds/media/posterCardNames.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { openMenuByClick } from '$test/beds/menus/openMenuByClick.ts';
import { pickMenuRadio } from '$test/beds/menus/pickMenuRadio.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { useWaitForLateRequests } from '$test/beds/query/useWaitForLateRequests.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { serveDiscoverPage } from '$test/beds/request/serveDiscoverPage.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { lastPush } from '$test/beds/url/lastPush.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DiscoverPagedPage from './DiscoverPagedPage.svelte';
import type { DiscoverPagedPageProps } from './DiscoverPagedPageProps.ts';

type View = DiscoverPagedPageProps['view'];

const TRENDING_MOVIES: View = { type: 'movie', kind: 'trending' };

function openList(search: `?${string}` | '' = '') {
  followNavigations('/movies/trending', search);
}

function renderPage(view: View = TRENDING_MOVIES) {
  return renderComponent(DiscoverPagedPage, {
    props: { view },
    factory: () => useWaitForLateRequests(),
  });
}

// The page and the hide a list request carries.
const sentOf = (search: URLSearchParams) =>
  ['page', 'ignore_watched']
    .filter((name) => search.has(name))
    .map((name) => `${name}=${search.get(name)}`)
    .join('&');

const COUNT_LINE = '1,234 watchers of 190 movies!';

const STATIC_LINE = 'What everyone is watching right now.';

const SECOND_PAGE = {
  url: MOVIE_TRENDING_URL,
  page: 2,
  pageCount: 5,
  itemCount: 190,
  trendingUserCount: 1234,
};

const countLine = () => screen.getByRole('heading', { level: 2 });

// Opens page 2 of 5 of the trending movies, and waits for its 38 cards.
async function renderSecondPage() {
  openList('?page=2');
  serveDiscoverPage(SECOND_PAGE);
  const rendered = renderPage();
  await waitFor(() =>
    expect(posterGridCells(rendered.container)).toHaveLength(38)
  );

  return rendered;
}

// Opens page 2 of 5 of the trending movies with no entries, and waits for its empty box.
async function renderEmptySecondPage() {
  openList('?page=2');
  servePaged({ ...SECOND_PAGE, body: [] });
  renderPage();
  await screen.findByText('Nothing here right now.');
}

describe('section: DiscoverPagedPage', () => {
  it.each(DISCOVER_LISTS)(
    'should read the $view.kind $view.type list',
    async ({ view, inputs }) => {
      const { container } = renderPage(view);

      await waitFor(() =>
        expect(posterCardNames(container)).toEqual(
          inputs.map(({ entry }) => entry.title),
        )
      );
    },
  );

  it("should title the document from its view, the period's included", () => {
    renderPage({ type: 'show', kind: 'watched', period: 'monthly' });

    expect(document.title).toBe(
      'Most watched shows for the last 30 days · Trakt Classic',
    );
  });

  it('should draw a full trending page of 38 cards under its count line, linking the pages either side', async () => {
    const { container } = await renderSecondPage();

    expect(posterGrid(container)).toHaveAttribute('data-hero', 'true');
    expect(countLine()).toHaveTextContent(COUNT_LINE);
    expect(hrefsOf('Previous page')).toEqual([
      '/movies/trending',
      '/movies/trending',
    ]);
    expect(hrefsOf('Next page')).toEqual([
      '/movies/trending?page=3',
      '/movies/trending?page=3',
    ]);
  });

  it('should keep the eye, the period and a param the page does not know in the links to the pages either side, page 1 without a page', async () => {
    followNavigations(
      '/movies/watched/weekly',
      '?page=2&fade=watched&ref=feed',
    );
    servePaged({ url: MOVIE_WATCHED_URL, body: [], page: 2, pageCount: 3 });
    renderPage(WATCHED_WEEKLY);
    await screen.findByText('Nothing here right now.');

    expect(hrefsOf('Previous page')).toEqual([
      '/movies/watched/weekly?fade=watched&ref=feed',
      '/movies/watched/weekly?fade=watched&ref=feed',
    ]);
    expect(hrefsOf('Next page')).toEqual([
      '/movies/watched/weekly?page=3&fade=watched&ref=feed',
      '/movies/watched/weekly?page=3&fade=watched&ref=feed',
    ]);
  });

  it.each([
    { name: 'a ready page', open: renderSecondPage },
    { name: 'an empty page', open: renderEmptySecondPage },
  ])(
    'should keep the next caret and the count line of $name while the next page loads',
    async ({ open }) => {
      await open();
      const nextPage = holdRequest({ method: 'get', url: MOVIE_TRENDING_URL });

      await goto(resolve('/movies/trending?page=3'));
      await nextPage.requested;

      expect(hrefsOf('Next page')).toEqual(['/movies/trending?page=4']);
      expect(countLine()).toHaveTextContent(COUNT_LINE);
    },
  );

  it("should show neither the next caret nor the count line over the next page's error", async () => {
    await renderSecondPage();
    failOnce(MOVIE_TRENDING_URL);

    await goto(resolve('/movies/trending?page=3'));
    await screen.findByRole('button', { name: 'Retry' });

    expect(screen.queryAllByRole('link', { name: 'Next page' })).toEqual([]);
    expect(countLine()).toHaveTextContent(STATIC_LINE);
  });

  it('should link the pages either side, from the title and the bottom, of a page that a hide emptied', async () => {
    openList('?page=2&hide=released');
    serveDiscoverPage(SECOND_PAGE);
    renderPage();

    expect(
      await screen.findByText('Nothing on this page matches these filters.'),
    ).toBeVisible();
    expect(hrefsOf('Previous page')).toEqual([
      '/movies/trending?hide=released',
      '/movies/trending?hide=released',
    ]);
    expect(hrefsOf('Next page')).toEqual([
      '/movies/trending?page=3&hide=released',
      '/movies/trending?page=3&hide=released',
    ]);
  });

  it.each(
    [
      {
        name: 'the filters match nothing when a hide emptied the only page',
        search: '?hide=released',
        body: MoviesTrendingResponseMock,
        text: 'Nothing matches these filters.',
      },
      {
        name:
          'the filters match nothing when the server hides every watched title',
        search: '?hide=watched',
        body: [],
        text: 'Nothing matches these filters.',
      },
      {
        name: 'nothing is here when a hide meets no titles',
        search: '?hide=released',
        body: [],
        text: 'Nothing here right now.',
      },
    ] as const,
  )('should say that $name', async ({ search, body, text }) => {
    openList(search);
    servePaged({ url: MOVIE_TRENDING_URL, body });
    renderPage();

    expect(await screen.findByText(text)).toBeVisible();
  });

  it('should keep neither the next caret nor the count line while a hide loads', async () => {
    stubClientRects();
    await renderSecondPage();
    const hidden = holdRequest({ method: 'get', url: MOVIE_TRENDING_URL });
    await openEyeMenu();

    await pressMenuCheckbox('Hide Watched');
    await hidden.requested;

    expect(screen.queryAllByRole('link', { name: 'Next page' })).toEqual([]);
    expect(countLine()).toHaveTextContent(STATIC_LINE);
  });

  it.each(
    [
      {
        from: 'page 1',
        search: '',
        press: 'Hide Watched',
        turning: 'on',
        sent: ['page=1', 'page=1&ignore_watched=true'],
      },
      {
        from: 'page 3',
        search: '?page=3',
        press: 'Hide Watched',
        turning: 'on',
        sent: ['page=3', 'page=1&ignore_watched=true'],
      },
      {
        from: 'page 3 under hide',
        search: '?page=3&hide=watched',
        press: 'Hide Watched',
        turning: 'off',
        sent: ['page=3&ignore_watched=true', 'page=1'],
      },
      {
        from: 'page 3',
        search: '?page=3',
        press: 'Fade Watched',
        turning: 'on',
        sent: ['page=3'],
      },
    ] as const,
  )(
    'should send $sent when $press is pressed from $from, turning it $turning',
    async ({ search, press, sent }) => {
      stubClientRects();
      openList(search);
      const searches = recordSearches(
        MOVIE_TRENDING_URL,
        MoviesTrendingResponseMock,
      );
      const { container, hooks } = renderPage();
      await waitFor(() => expect(posterGridCells(container)).not.toEqual([]));
      await openEyeMenu();

      await pressMenuCheckbox(press);
      await (await hooks)();

      expect(searches.map(sentOf)).toEqual(sent);
    },
  );

  it("should push the picked period's list", async () => {
    stubClientRects();
    openAt('/movies/watched/weekly');
    const { container } = renderPage(WATCHED_WEEKLY);
    await waitFor(() => expect(posterGridCells(container)).not.toEqual([]));
    await openMenuByClick('Period: Last 7 Days', 'Period');

    await pickMenuRadio('Last Day');

    await waitFor(() => expect(lastPush()).toBe('/movies/watched/daily'));
  });
});
