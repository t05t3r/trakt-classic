import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { EarlyRatingsUserSettingsResponseMock } from '$mocks/data/users/response/EarlyRatingsUserSettingsResponseMock.ts';
import { serveUserSettings } from '$test/beds/auth/serveUserSettings.ts';
import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { useRowCount } from '$lib/stores/useRowCount.ts';
import type {
  RecommendationsMovieResponse,
  RecommendationsShowResponse,
} from '$lib/requests/models/RecommendationsResponse.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { MOVIE_ONE_HIDE_URL } from '$mocks/data/recommendations/MOVIE_ONE_HIDE_URL.ts';
import { MOVIE_ONE_HIDE_WRITE } from '$mocks/data/recommendations/MOVIE_ONE_HIDE_WRITE.ts';
import { NO_RECOMMENDATIONS } from '$mocks/data/recommendations/NO_RECOMMENDATIONS.ts';
import { RECOMMENDED_SHOWS_URL } from '$mocks/data/recommendations/RECOMMENDED_SHOWS_URL.ts';
import { RECOMMENDED_MOVIES_URL } from '$mocks/data/recommendations/RECOMMENDED_MOVIES_URL.ts';
import { server } from '$mocks/server.ts';
import { settledButton } from '$test/beds/buttons/settledButton.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { cards } from '$test/beds/dashboard/cards.ts';
import { readyCards } from '$test/beds/dashboard/readyCards.ts';
import { toastTexts } from '$test/beds/feedback/toastTexts.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import { hideLabel } from '$test/beds/media-actions/hideLabel.ts';
import { findDroppedDevs } from '$test/beds/media-card/findDroppedDevs.ts';
import { waitNegativeClaim } from '$test/beds/promise/waitNegativeClaim.ts';
import { holdHide } from '$test/beds/request/holdHide.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import QuickActions from '$lib/features/media-actions/components/QuickActions.svelte';
import { SILO_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_ACTIONS_TARGET.ts';
import { SILO_HIDE_TARGET } from '$mocks/data/media-actions/SILO_HIDE_TARGET.ts';
import { ShowDevsResponseMock } from '$mocks/data/summary/shows/devs/ShowDevsResponseMock.ts';
import { ShowSiloResponseMock } from '$mocks/data/summary/shows/silo/response/ShowSiloResponseMock.ts';
import { SILO_HIDE_WRITE } from '$mocks/data/recommendations/SILO_HIDE_WRITE.ts';
import { holdResponse } from '$test/beds/request/holdResponse.ts';
import { recommendedMovies } from '$test/beds/request/recommendedMovies.ts';
import { recommendedShows } from '$test/beds/request/recommendedShows.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import { useWaitForQueriesIdle } from '$test/beds/query/useWaitForQueriesIdle.ts';
import { useWaitForQueryFetching } from '$test/beds/query/useWaitForQueryFetching.ts';
import { recommendedMoviesQuery } from '$lib/requests/queries/recommendations/recommendedMoviesQuery.ts';
import { stubScrollIntoView } from '$test/beds/scroll/stubScrollIntoView.ts';
import { cleanup, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import RecommendationsSection from './RecommendationsSection.svelte';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

type Answer = () => Response | Promise<Response>;

function serve({ shows, movies }: { shows: Answer; movies: Answer }) {
  server.use(
    http.get(RECOMMENDED_SHOWS_URL, shows),
    http.get(RECOMMENDED_MOVIES_URL, movies),
  );
}

const json =
  (body: RecommendationsShowResponse | RecommendationsMovieResponse) => () =>
    HttpResponse.json(body);

async function renderRegions<F = never>(factory?: () => F) {
  const { container, userLoaded, hooks } = renderComponent(
    RecommendationsSection,
    { props: {}, factory },
  );
  await userLoaded;

  return {
    container,
    hooks,
    shows: await screen.findByRole('region', { name: 'Show Recommendations' }),
    movies: await screen.findByRole('region', {
      name: 'Movie Recommendations',
    }),
  };
}

const CELL_SELECTOR = '.row-reveal-cell';

const RECOMMENDED_MOVIES_QUERIES = {
  queryKey: [recommendedMoviesQuery().queryKey.at(0)],
};

function openCells(region: HTMLElement) {
  return cards(region, `${CELL_SELECTOR}:not(.is-collapsed)`);
}

// A column with no cells may not have read yet, so an empty one waits for its text.
async function readyColumn(region: HTMLElement, count: number) {
  if (count === 0) {
    await within(region).findByText(NO_RECOMMENDATIONS);
    return;
  }
  await readyCards({ region, selector: CELL_SELECTOR, count });
}

// Serves that many recommended shows and movies, and waits for both columns' reads.
async function renderReadyColumns<F = never>(
  { shows, movies }: { shows: number; movies: number },
  factory?: () => F,
) {
  serve({
    shows: json(recommendedShows(shows)),
    movies: json(recommendedMovies(movies)),
  });
  const regions = await renderRegions(factory);
  await readyColumn(regions.shows, shows);
  await readyColumn(regions.movies, movies);

  return regions;
}

// No shows; the movies first, then every later movies read held on the refetch.
function serveMoviesThenHold(
  first: RecommendationsMovieResponse,
  refetched: RecommendationsMovieResponse,
) {
  const refetch = holdResponse(() => HttpResponse.json(refetched));
  const answers = [json(first)];
  serve({
    shows: json([]),
    movies: () => (answers.shift() ?? refetch.answer)(),
  });

  return refetch;
}

// Marks Movie 1 of four watched, which starts the movies refetch.
async function watchMovieOne(moviesRegion: HTMLElement) {
  await readyColumn(moviesRegion, 4);
  const watch = await settledButton('Mark "Movie 1" as watched', moviesRegion);
  await userEvent.click(watch);
}

// The shared navigator sits under both columns, outside either column.
function sharedButton(name: 'less' | 'more') {
  return screen.queryAllByRole('button', { name })
    .find((button) => button.closest('.recommendations-column') == null);
}

// A phone navigator sits in its column, under the column's section.
function columnOf(region: HTMLElement) {
  const column = assertDefined(
    region.closest<HTMLElement>('.recommendations-column'),
    'no column',
  );
  return column;
}

function phoneButton(region: HTMLElement, name: 'less' | 'more') {
  return within(columnOf(region)).queryByRole('button', { name });
}

function phoneControls(region: HTMLElement) {
  return Array.from(
    columnOf(region).querySelectorAll('.trakt-load-more .load-more-control'),
  ).map((control) => control.textContent?.trim());
}

function titles(region: HTMLElement) {
  return [...region.querySelectorAll('.trakt-poster-card h3')]
    .map((heading) => heading.textContent?.trim());
}

function hideButton(region: HTMLElement, title: string) {
  return within(region).getByRole('button', { name: hideLabel(title) });
}

async function clickShared(name: 'less' | 'more') {
  const button = assertDefined(sharedButton(name), `no shared ${name}`);
  await userEvent.click(button);
}

describe('section: RecommendationsSection', () => {
  beforeEach(() => {
    setLayout('desktop');
    // "less" scrolls its controls into view, which jsdom cannot do.
    stubScrollIntoView();
  });

  it('should render the show and the movie column from their queries', async () => {
    const { shows, movies } = await renderRegions();

    expect(
      await within(shows).findByRole('heading', { level: 3, name: 'Silo' }),
    ).toBeVisible();
    expect(
      await within(movies).findByRole('heading', { level: 3, name: 'Heretic' }),
    ).toBeVisible();
  });

  it("should badge a dropped show with its drop date and show the viewer's rating in the corner", async () => {
    const [silo, other] = recommendedShows(2);
    serve({
      shows: json([
        { ...assertDefined(silo), show: ShowSiloResponseMock },
        { ...assertDefined(other), show: ShowDevsResponseMock },
      ]),
      movies: json(recommendedMovies(1)),
    });
    const { shows } = await renderRegions();

    expect(await findDroppedDevs(shows)).toBeVisible();
    expect(
      await within(shows).findByRole('link', {
        name: /^Silo Your rating: \d+$/,
      }),
    ).toBeVisible();
  });

  it('should show the community rating of a movie with no release date to a user who displays early ratings', async () => {
    serveUserSettings(EarlyRatingsUserSettingsResponseMock);
    const movie = assertDefined(recommendedMovies(1).at(0), 'no movie');
    serve({
      shows: json([]),
      movies: json([{ ...movie, movie: { ...movie.movie, released: null } }]),
    });
    const { movies: moviesRegion } = await renderRegions();

    await within(moviesRegion).findByRole('button', {
      name: 'Add or remove "Movie 1" from lists',
    });

    expect(moviesRegion.querySelector('.trakt-community-rating'))
      .toHaveTextContent('72%');
  });

  it('should leave no gap of its own under each help line', async () => {
    const { shows, movies } = await renderReadyColumns({ shows: 1, movies: 1 });

    expect(
      [shows, movies].map((region) =>
        region.querySelector('.trakt-section-header')?.getAttribute(
          'data-help-text-gap',
        )
      ),
    ).toEqual(['none', 'none']);
  });

  it('should link each column to its recommendations page by a name holding its visible text', async () => {
    const { shows, movies } = await renderRegions();

    const showsLink = within(shows).getByRole('link', {
      name: 'More show recommendations',
    });
    const moviesLink = within(movies).getByRole('link', {
      name: 'More movie recommendations',
    });
    expect(showsLink).toHaveAttribute('href', '/shows/recommendations');
    expect(moviesLink).toHaveAttribute('href', '/movies/recommendations');
    expect(showsLink).toHaveTextContent('More');
    expect(moviesLink).toHaveTextContent('More');
  });

  it('should open two rows of three in each column at first', async () => {
    const { shows: showsRegion, movies: moviesRegion } =
      await renderReadyColumns({ shows: 12, movies: 12 });

    expect(openCells(showsRegion)).toHaveLength(6);
    expect(openCells(moviesRegion)).toHaveLength(6);
  });

  it('should step both columns with the one navigator under them', async () => {
    const { shows: showsRegion, movies: moviesRegion } =
      await renderReadyColumns({ shows: 12, movies: 12 });
    await waitFor(() => expect(sharedButton('more')).toBeDefined());

    await clickShared('more');
    expect(openCells(showsRegion)).toHaveLength(9);
    expect(openCells(moviesRegion)).toHaveLength(9);

    await clickShared('less');
    await clickShared('less');
    expect(openCells(showsRegion)).toHaveLength(3);
    expect(openCells(moviesRegion)).toHaveLength(3);
    expect(sharedButton('less')).toBeUndefined();
  });

  it('should step from the longer column when the columns differ in length', async () => {
    const { shows: showsRegion, movies: moviesRegion } =
      await renderReadyColumns({ shows: 2, movies: 12 });
    await waitFor(() => expect(sharedButton('less')).toBeDefined());

    await clickShared('more');
    await clickShared('more');
    expect(openCells(moviesRegion)).toHaveLength(12);
    expect(openCells(showsRegion)).toHaveLength(2);
    expect(sharedButton('more')).toBeUndefined();

    await clickShared('less');
    expect(openCells(moviesRegion)).toHaveLength(9);
    expect(openCells(showsRegion)).toHaveLength(2);
  });

  it('should step the movies while the shows column is empty', async () => {
    const { movies: moviesRegion } = await renderReadyColumns({
      shows: 0,
      movies: 12,
    });
    await waitFor(() => expect(sharedButton('more')).toBeDefined());

    await clickShared('more');

    expect(openCells(moviesRegion)).toHaveLength(9);
  });

  it('should step the shows while the movies column failed', async () => {
    serve({
      shows: json(recommendedShows(12)),
      movies: () => new HttpResponse(null, { status: 500 }),
    });
    const { shows: showsRegion, movies: moviesRegion } = await renderRegions();
    expect(
      await within(moviesRegion).findByRole('button', { name: 'Retry' }),
    ).toBeVisible();
    await readyColumn(showsRegion, 12);
    await waitFor(() => expect(sharedButton('more')).toBeDefined());

    await clickShared('more');

    expect(openCells(showsRegion)).toHaveLength(9);
  });

  it('should render no navigator while neither column has items', async () => {
    const { container } = await renderReadyColumns({ shows: 0, movies: 0 });

    expect(container.querySelector('.trakt-load-more')).toBeNull();
  });

  it.each(
    REMOVALS.flatMap((removal) => [
      {
        ...removal,
        when: 'the shared navigator leaves',
        refetched: recommendedMovies(2),
      },
      { ...removal, when: 'neither column is ready', refetched: [] },
    ]),
  )(
    'should hand the focus to the shows section when $when, where removal $removal',
    async ({ emulate, refetched }) => {
      const refetch = serveMoviesThenHold(recommendedMovies(4), refetched);
      const { shows: showsRegion, movies: moviesRegion } =
        await renderRegions();
      await watchMovieOne(moviesRegion);
      await refetch.requested;
      emulate();

      const less = assertDefined(sharedButton('less'), 'no shared less');
      less.focus();
      refetch.release();

      await waitFor(() => expect(less.isConnected).toBe(false));
      expect(document.activeElement).toBe(showsRegion);
    },
  );

  describe('on phones', () => {
    beforeEach(() => {
      setLayout('mobile');
    });

    it("should step both columns by two cards from either column's navigator", async () => {
      const { shows: showsRegion, movies: moviesRegion } =
        await renderReadyColumns({ shows: 12, movies: 12 });
      expect(openCells(showsRegion)).toHaveLength(4);
      await waitFor(() =>
        expect(phoneButton(moviesRegion, 'more')).not.toBeNull()
      );
      expect(sharedButton('more')).toBeUndefined();

      const showsMore = assertDefined(
        phoneButton(showsRegion, 'more'),
        'no shows more',
      );
      await userEvent.click(showsMore);
      expect(openCells(showsRegion)).toHaveLength(6);
      expect(openCells(moviesRegion)).toHaveLength(6);

      const moviesLess = assertDefined(
        phoneButton(moviesRegion, 'less'),
        'no movies less',
      );
      await userEvent.click(moviesLess);
      expect(openCells(showsRegion)).toHaveLength(4);
      expect(openCells(moviesRegion)).toHaveLength(4);
    });

    it("should step the longer column by one row from the shorter column's navigator", async () => {
      const store = await renderStore(() =>
        useRowCount({ key: 'recommendations', rowMax: 4, defaultCount: 2 })
      );
      store.setRowCount(4);
      cleanup();
      const { shows: showsRegion, movies: moviesRegion } =
        await renderReadyColumns({ shows: 4, movies: 12 });
      expect(openCells(moviesRegion)).toHaveLength(8);
      await waitFor(() =>
        expect(phoneButton(showsRegion, 'less')).not.toBeNull()
      );

      const showsLess = assertDefined(
        phoneButton(showsRegion, 'less'),
        'no shows less',
      );
      await userEvent.click(showsLess);

      expect(openCells(moviesRegion)).toHaveLength(6);
      expect(openCells(showsRegion)).toHaveLength(4);
    });

    it('should offer the same controls under both columns', async () => {
      const { shows: showsRegion, movies: moviesRegion } =
        await renderReadyColumns({ shows: 4, movies: 12 });
      await waitFor(() => expect(phoneControls(showsRegion)).toHaveLength(2));

      expect(phoneControls(showsRegion)).toEqual(['less', 'more']);
      expect(phoneControls(moviesRegion)).toEqual(['less', 'more']);
    });

    // The room under a phone navigator is CSS keyed on these marks; the
    // shared navigator overhangs the section, so the section is never marked.
    it('should give a navigator and its room only to each column that shows cards', async () => {
      const { container, shows: showsRegion, movies: moviesRegion } =
        await renderReadyColumns({ shows: 0, movies: 12 });
      await waitFor(() =>
        expect(phoneButton(moviesRegion, 'more')).not.toBeNull()
      );

      expect(phoneControls(showsRegion)).toEqual([]);
      expect(
        [showsRegion, moviesRegion].map((region) =>
          columnOf(region).classList.contains('has-navigator')
        ),
      ).toEqual([false, true]);
      expect(container.querySelector('.trakt-recommendations-section'))
        .not.toHaveClass('has-navigator');
    });

    it.each(REMOVALS)(
      'should keep the focus in a phone navigator whose control leaves, where removal $removal',
      async ({ emulate }) => {
        const { shows: showsRegion, movies: moviesRegion } =
          await renderReadyColumns({ shows: 12, movies: 12 });
        await waitFor(() =>
          expect(phoneButton(showsRegion, 'less')).not.toBeNull()
        );
        emulate();

        phoneButton(showsRegion, 'less')?.focus();
        await userEvent.keyboard('{Enter}');

        expect(openCells(moviesRegion)).toHaveLength(2);
        expect(phoneButton(showsRegion, 'less')).toBeNull();
        expect(document.activeElement).toBe(phoneButton(showsRegion, 'more'));
      },
    );

    it.each(REMOVALS)(
      "should hand the focus to the column's section when its phone navigator leaves, where removal $removal",
      async ({ emulate }) => {
        const refetch = serveMoviesThenHold(
          recommendedMovies(4),
          recommendedMovies(2),
        );
        const { movies: moviesRegion } = await renderRegions();
        await watchMovieOne(moviesRegion);
        await refetch.requested;
        emulate();

        const less = assertDefined(
          phoneButton(moviesRegion, 'less'),
          'no movies less',
        );
        less.focus();
        refetch.release();

        await waitFor(() => expect(less.isConnected).toBe(false));
        expect(document.activeElement).toBe(moviesRegion);
      },
    );
  });

  describe('hide', () => {
    // Hides Movie 1 of two on a fixed clock and waits for its write.
    async function hideMovieOne() {
      const standAt = fixNow();
      const writes = recordWrites();
      const { movies: moviesRegion } = await renderReadyColumns({
        shows: 0,
        movies: 2,
      });

      await userEvent.click(hideButton(moviesRegion, 'Movie 1'));
      await waitFor(() => expect(writes).toEqual([MOVIE_ONE_HIDE_WRITE]));

      return { writes, moviesRegion, standAt };
    }

    it('should give each card a Hide row with a flipped glyph, named for its title', async () => {
      const { shows: showsRegion, movies: moviesRegion } =
        await renderReadyColumns({ shows: 1, movies: 1 });

      const hide = hideButton(showsRegion, 'Show 1');

      expect(hide).toHaveTextContent('Hide');
      expect(hide.closest('h4')).not.toBeNull();
      expect(hide.querySelector('svg')).toHaveClass(
        'tabler-icon-ban',
        'trakt-icon-mirrored',
      );
      expect(hideButton(moviesRegion, 'Movie 1')).toBeVisible();
    });

    it('should remove the card at once, before the hide lands', async () => {
      const request = holdHide(MOVIE_ONE_HIDE_URL);
      const { movies: moviesRegion } = await renderReadyColumns({
        shows: 0,
        movies: 2,
      });

      await userEvent.click(hideButton(moviesRegion, 'Movie 1'));
      await request.requested;

      expect(titles(moviesRegion)).toEqual(['Movie 2']);
    });

    it('should ignore a click on the card that moved under it 499 ms after the last hide', async () => {
      const { writes, moviesRegion, standAt } = await hideMovieOne();

      standAt(499);
      await userEvent.click(hideButton(moviesRegion, 'Movie 2'));
      await waitNegativeClaim();

      expect(writes).toEqual([MOVIE_ONE_HIDE_WRITE]);
      expect(titles(moviesRegion)).toEqual(['Movie 2']);
    });

    it('should send the next hide 500 ms after the last hide', async () => {
      const { writes, moviesRegion, standAt } = await hideMovieOne();

      standAt(500);
      await userEvent.click(hideButton(moviesRegion, 'Movie 2'));

      await waitFor(() =>
        expect(writes).toEqual([
          MOVIE_ONE_HIDE_WRITE,
          'DELETE /recommendations/movies/movie-2',
        ])
      );
      expect(titles(moviesRegion)).toEqual([]);
    });

    it("should ignore a card's hide 499 ms after a quick icon's hide", async () => {
      const standAt = fixNow();
      const writes = recordWrites();
      const { movies: moviesRegion } = await renderReadyColumns({
        shows: 0,
        movies: 2,
      });
      renderComponent(QuickActions, {
        props: { target: SILO_ACTIONS_TARGET, hide: SILO_HIDE_TARGET },
      });

      await userEvent.click(
        await screen.findByRole('button', { name: hideLabel('Silo') }),
      );
      await waitFor(() => expect(writes).toEqual([SILO_HIDE_WRITE]));
      standAt(499);
      await userEvent.click(hideButton(moviesRegion, 'Movie 1'));
      await waitNegativeClaim();

      expect(writes).toEqual([SILO_HIDE_WRITE]);
      expect(titles(moviesRegion)).toEqual(['Movie 1', 'Movie 2']);
    });

    it('should render the refetch after the hide without the card', async () => {
      // Ids unchanged, so only the new title tells the refetch has landed.
      const refetched = recommendedMovies(2).map((entry) =>
        entry.movie.ids.slug === 'movie-2'
          ? { ...entry, movie: { ...entry.movie, title: 'Movie 2, refetched' } }
          : entry
      );
      const refetch = serveMoviesThenHold(recommendedMovies(2), refetched);
      const { movies: moviesRegion } = await renderRegions();
      await readyColumn(moviesRegion, 2);

      await userEvent.click(hideButton(moviesRegion, 'Movie 1'));
      await refetch.requested;
      refetch.release();

      await waitFor(() =>
        expect(titles(moviesRegion)).toContain('Movie 2, refetched')
      );
      expect(titles(moviesRegion)).toEqual(['Movie 2, refetched']);
    });

    it('should bring the card back and show the error toast when the hide fails', async () => {
      const request = holdHide(MOVIE_ONE_HIDE_URL, 500);
      const { movies: moviesRegion } = await renderReadyColumns({
        shows: 0,
        movies: 2,
      });

      await userEvent.click(hideButton(moviesRegion, 'Movie 1'));
      await request.requested;
      request.release();

      await waitFor(() => expect(toastTexts()).toEqual([FAILED_WRITE_TOAST]));
      await waitFor(() =>
        expect(titles(moviesRegion)).toEqual(['Movie 1', 'Movie 2'])
      );
    });

    it('should leave a title hidden before an unmount out of the next mount', async () => {
      const request = holdHide(MOVIE_ONE_HIDE_URL);
      const first = await renderReadyColumns({ shows: 0, movies: 2 }, () => ({
        waitForQueryFetching: useWaitForQueryFetching(),
        waitForQueriesIdle: useWaitForQueriesIdle(),
      }));
      const { waitForQueryFetching, waitForQueriesIdle } = await first.hooks;
      await userEvent.click(hideButton(first.movies, 'Movie 1'));
      await request.requested;
      request.release();
      // The hide settles once its invalidation's refetch has landed.
      await waitForQueryFetching(RECOMMENDED_MOVIES_QUERIES);
      await waitForQueriesIdle(RECOMMENDED_MOVIES_QUERIES);

      cleanup();
      const { movies: moviesRegion } = await renderRegions();
      await readyColumn(moviesRegion, 1);

      expect(titles(moviesRegion)).toEqual(['Movie 2']);
    });

    it.each(REMOVALS)(
      'should hand the focus to the column section when the hidden card leaves, where removal $removal',
      async ({ emulate }) => {
        holdHide(MOVIE_ONE_HIDE_URL);
        const { movies: moviesRegion } = await renderReadyColumns({
          shows: 1,
          movies: 2,
        });
        emulate();

        const hide = hideButton(moviesRegion, 'Movie 1');
        hide.focus();
        await userEvent.keyboard('{Enter}');

        await waitFor(() => expect(hide.isConnected).toBe(false));
        expect(document.activeElement).toBe(moviesRegion);
      },
    );

    it('should hide the card on a Space press', async () => {
      const writes = recordWrites();
      const { movies: moviesRegion } = await renderReadyColumns({
        shows: 0,
        movies: 2,
      });

      hideButton(moviesRegion, 'Movie 1').focus();
      await userEvent.keyboard('[Space]');

      await waitFor(() => expect(writes).toEqual([MOVIE_ONE_HIDE_WRITE]));
      expect(titles(moviesRegion)).toEqual(['Movie 2']);
    });
  });
});
