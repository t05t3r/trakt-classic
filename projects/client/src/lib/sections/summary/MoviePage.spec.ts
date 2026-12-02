import { WELL_KNOWN_MEDIA_QUERY } from '$lib/stores/css/WELL_KNOWN_MEDIA_QUERY.ts';
import { SYNC_RATINGS_URL } from '$mocks/data/sync/SYNC_RATINGS_URL.ts';
import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import { MovieHereticStatsResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticStatsResponseMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { HERETIC_COMMENTS_URL } from '$mocks/data/movies/HERETIC_COMMENTS_URL.ts';
import { HERETIC_OFFICIAL_LISTS_URL } from '$mocks/data/movies/HERETIC_OFFICIAL_LISTS_URL.ts';
import { OFFICIAL_LIST_PAGE_PATH } from '$mocks/data/lists/OFFICIAL_LIST_PAGE_PATH.ts';
import { HereticCollectionListsResponseMock } from '$mocks/data/summary/movies/heretic/response/HereticCollectionListsResponseMock.ts';
import { server } from '$mocks/server.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fakeLayouts } from '$test/beds/css/fakeLayouts.ts';
import { stubOverflow } from '$test/beds/layout/stubOverflow.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { holdPost } from '$test/beds/request/holdPost.ts';
import { commentPage } from '$test/beds/request/commentPage.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { servePaged } from '$test/beds/request/servePaged.ts';
import { serveTwoPages } from '$test/beds/request/serveTwoPages.ts';
import { ratingCornerNames } from '$test/beds/summary/ratingCornerNames.ts';
import { screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import MoviePage from './MoviePage.svelte';

const setLayout = fakeLayouts({
  desktop: WELL_KNOWN_MEDIA_QUERY.desktop,
  mobile: WELL_KNOWN_MEDIA_QUERY.mobile,
});

const HERETIC_SLUG = MovieHereticResponseMock.ids.slug;
const MATRIX_SLUG = MovieMatrixResponseMock.ids.slug;

function renderPage(slug = HERETIC_SLUG) {
  return renderComponent(MoviePage, { props: { slug } });
}

// Only the summary is served; the rest of its reads fail at once.
function serveMatrix() {
  server.use(
    http.get(
      `http://localhost/movies/${MATRIX_SLUG}`,
      () => HttpResponse.json(MovieMatrixResponseMock),
    ),
    http.get(`http://localhost/movies/${MATRIX_SLUG}/*`, notFound),
  );
}

const commentsRegion = () => screen.getByRole('region', { name: 'Comments' });

// Resolves once the comments show `count` cards, to their bodies.
async function commentBodies(count: number) {
  const read = () =>
    within(commentsRegion()).queryAllByText(/^Comment \d+$/).map((body) =>
      body.textContent
    );
  await waitFor(() => expect(read()).toHaveLength(count));
  return read();
}

describe('component: MoviePage', () => {
  describe('the user rating', () => {
    it('should show a picked rating in the slot and both poster corners', async () => {
      setLayout('desktop');
      stubClientRects();
      const write = holdPost(SYNC_RATINGS_URL);
      renderPage();
      const slot = await screen.findByRole('button', {
        name: '10 Totally Ninja!',
      });
      await waitFor(() =>
        expect(ratingCornerNames()).toEqual([
          'Your rating: 10',
          'Your rating: 10',
        ])
      );

      await userEvent.click(slot);
      await userEvent.click(
        await screen.findByRole('button', { name: '8 hearts, Great' }),
      );

      await write.requested;
      expect(screen.getByRole('button', { name: '8 Great' })).toHaveFocus();
      expect(ratingCornerNames()).toEqual(['Your rating: 8', 'Your rating: 8']);
    });
  });

  describe('the actors', () => {
    it('should show the cast in one Cast tab', async () => {
      setLayout('desktop');
      renderPage();

      const block = await screen.findByRole('region', { name: 'Actors' });

      expect(
        await within(block).findByRole('tab', { selected: true }),
      ).toHaveTextContent('Cast 15');
      expect(within(block).getAllByRole('tab')).toHaveLength(1);
    });
  });

  // The next movie's summary is in the cache, as a navigation's load leaves it.
  it("should start the next movie's overview clamped", async () => {
    setLayout('desktop');
    stubOverflow();
    serveMatrix();
    const { rerender } = renderPage(MATRIX_SLUG);
    await screen.findByText(MovieMatrixResponseMock.overview ?? '');

    await rerender({ slug: HERETIC_SLUG });
    await screen.findByText(MovieHereticResponseMock.overview ?? '');
    await userEvent.click(
      await screen.findByRole('button', { name: 'Read more' }),
    );
    await rerender({ slug: MATRIX_SLUG });
    await screen.findByText(MovieMatrixResponseMock.overview ?? '');

    expect(await screen.findByRole('button', { name: 'Read more' }))
      .toHaveAttribute('aria-expanded', 'false');
  });

  // Matrix's stats are in the cache on the way back, so only the key remounts its comments.
  it("should start the next movie's comments at its own first three", async () => {
    setLayout('desktop');
    serveMatrix();
    server.use(
      http.get(
        `http://localhost/movies/${MATRIX_SLUG}/stats`,
        () => HttpResponse.json(MovieHereticStatsResponseMock),
      ),
    );
    servePaged({
      url: `http://localhost/movies/${MATRIX_SLUG}/comments/likes`,
      body: commentPage({ page: 3 }),
    });
    serveTwoPages({
      url: `${HERETIC_COMMENTS_URL}/likes`,
      first: commentPage({ page: 1 }),
      second: notFound,
    });
    const { rerender } = renderPage(MATRIX_SLUG);
    await commentBodies(3);

    await rerender({ slug: HERETIC_SLUG });
    await commentBodies(3);
    await userEvent.click(
      within(commentsRegion()).getByRole('button', { name: 'more' }),
    );
    await commentBodies(10);
    await rerender({ slug: MATRIX_SLUG });

    expect(await commentBodies(3)).toEqual([
      'Comment 21',
      'Comment 22',
      'Comment 23',
    ]);
    expect(within(commentsRegion()).queryByRole('button', { name: 'less' }))
      .toBeNull();
  });

  describe('the collection crumb', () => {
    it('should link the crumb to the collection by its id', async () => {
      server.use(
        http.get(
          HERETIC_OFFICIAL_LISTS_URL,
          () => HttpResponse.json(HereticCollectionListsResponseMock),
        ),
      );
      renderPage();

      const crumb = await screen.findByRole('heading', {
        level: 2,
        name: 'Heretic Collection',
      });

      expect(within(crumb).getByRole('link'))
        .toHaveAttribute('href', OFFICIAL_LIST_PAGE_PATH);
    });
  });

  describe('the lists block', () => {
    it('should count the lists in the sidebar', async () => {
      setLayout('desktop');
      renderComponent(MoviePage, {
        props: { slug: MovieHereticResponseMock.ids.slug },
      });

      const entry = await screen.findByRole('link', { name: '14,650 Lists' });

      expect(entry).toHaveAttribute('href', '#lists');
    });
  });
});
