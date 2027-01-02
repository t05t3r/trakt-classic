import type { RecommendationsMovieResponse } from '$lib/requests/models/RecommendationsResponse.ts';
import { FAILED_WRITE_TOAST } from '$mocks/data/media-actions/FAILED_WRITE_TOAST.ts';
import { MOVIE_ONE_HIDE_URL } from '$mocks/data/recommendations/MOVIE_ONE_HIDE_URL.ts';
import { MOVIE_ONE_HIDE_WRITE } from '$mocks/data/recommendations/MOVIE_ONE_HIDE_WRITE.ts';
import { NO_RECOMMENDATIONS } from '$mocks/data/recommendations/NO_RECOMMENDATIONS.ts';
import { RECOMMENDED_MOVIES_URL } from '$mocks/data/recommendations/RECOMMENDED_MOVIES_URL.ts';
import { RECOMMENDED_SHOWS_URL } from '$mocks/data/recommendations/RECOMMENDED_SHOWS_URL.ts';
import { RecommendedMoviesResponseMock } from '$mocks/data/recommendations/response/RecommendedMoviesResponseMock.ts';
import { describeUnpagedDiscoverPage } from '$test/beds/discover/describeUnpagedDiscoverPage.ts';
import {
  renderUnpagedDiscoverPage,
  type UnpagedDiscoverPage,
} from '$test/beds/discover/renderUnpagedDiscoverPage.ts';
import { toastTexts } from '$test/beds/feedback/toastTexts.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import { hideLabel } from '$test/beds/media-actions/hideLabel.ts';
import { posterCardNames } from '$test/beds/media/posterCardNames.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { holdHide } from '$test/beds/request/holdHide.ts';
import { recommendedMovies } from '$test/beds/request/recommendedMovies.ts';
import { recommendedShows } from '$test/beds/request/recommendedShows.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import RecommendationsPage from './RecommendationsPage.svelte';
import type { RecommendationsPageProps } from './RecommendationsPageProps.ts';

type View = RecommendationsPageProps['view'];

const MOVIES: UnpagedDiscoverPage<View> = {
  component: RecommendationsPage,
  view: { type: 'movie', kind: 'recommendations' },
  path: '/movies/recommendations',
  url: RECOMMENDED_MOVIES_URL,
};

const SHOWS: UnpagedDiscoverPage<View> = {
  component: RecommendationsPage,
  view: { type: 'show', kind: 'recommendations' },
  path: '/shows/recommendations',
  url: RECOMMENDED_SHOWS_URL,
};

// Heretic, which the user's history holds, before "Movie 1", which it does not.
const HERETIC_AND_MOVIE_ONE: RecommendationsMovieResponse = [
  ...RecommendedMoviesResponseMock,
  ...recommendedMovies(1),
];

// Opens the recommended movies "Movie 1" to "Movie 3", and waits for their cards.
async function renderThreeMovies() {
  const rendered = renderUnpagedDiscoverPage(MOVIES, {
    body: recommendedMovies(3),
  });
  await waitFor(() =>
    expect(posterGridCells(rendered.container)).toHaveLength(3)
  );

  return rendered;
}

const hideButton = (title: string) =>
  screen.findByRole('button', { name: hideLabel(title) });

describe('section: RecommendationsPage', () => {
  describeUnpagedDiscoverPage({
    page: MOVIES,
    body: HERETIC_AND_MOVIE_ONE,
    unwatched: 'Movie 1',
    link: 'Recommendations',
    description: 'Recommendations from the Trakt community.',
    ignoreWatched: {
      off: [null],
      fade: [null],
      hide: ['true'],
      pressed: [null, 'true'],
    },
    emptyText: NO_RECOMMENDATIONS,
    retried: ['Heretic'],
  });

  it.each([
    { page: SHOWS, body: recommendedShows(38), title: 'Recommended shows' },
    { page: MOVIES, body: recommendedMovies(38), title: 'Recommended movies' },
  ])(
    'should draw the 38 recommended titles of a $page.view.type list from one read of 38, titled "$title"',
    async ({ page, body, title }) => {
      const { container, searches, hooks } = renderUnpagedDiscoverPage(page, {
        body,
      });

      await waitFor(() => expect(posterGridCells(container)).toHaveLength(38));
      await (await hooks)();

      expect(searches.map((search) => search.get('limit'))).toEqual(['38']);
      expect(document.title).toBe(`${title} · Trakt Classic`);
    },
  );

  it('should remove a hidden card at once, while its hide is in flight', async () => {
    const writes = recordWrites();
    const request = holdHide(MOVIE_ONE_HIDE_URL);
    const { container } = await renderThreeMovies();

    await userEvent.click(await hideButton('Movie 1'));
    await request.requested;

    expect(posterCardNames(container)).toEqual(['Movie 2', 'Movie 3']);
    expect(writes).toEqual([MOVIE_ONE_HIDE_WRITE]);
  });

  it('should bring the card back and show the error toast when its hide fails', async () => {
    const request = holdHide(MOVIE_ONE_HIDE_URL, 500);
    const { container } = await renderThreeMovies();

    await userEvent.click(await hideButton('Movie 1'));
    await request.requested;
    request.release();

    await waitFor(() => expect(toastTexts()).toEqual([FAILED_WRITE_TOAST]));
    await waitFor(() =>
      expect(posterCardNames(container)).toEqual([
        'Movie 1',
        'Movie 2',
        'Movie 3',
      ])
    );
  });

  it.each(
    REMOVALS.flatMap((removal) => [
      { ...removal, from: 'hero card 1', hidden: 'Movie 1', next: 'Movie 2' },
      { ...removal, from: 'hero card 2', hidden: 'Movie 2', next: 'Movie 3' },
    ]),
  )(
    'should hand the focus from $from to the next card when its Hide removes it, where removal $removal',
    async ({ emulate, hidden, next }) => {
      await renderThreeMovies();
      const hide = await hideButton(hidden);
      emulate();

      hide.focus();
      await userEvent.keyboard('{Enter}');

      await waitFor(() => expect(hide.isConnected).toBe(false));
      expect(screen.getAllByRole('link', { name: next }).at(0)).toHaveFocus();
    },
  );
});
