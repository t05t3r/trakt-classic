import type { MovieBoxOfficeResponse } from '$lib/requests/queries/movies/movieBoxOfficeQuery.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { MOVIE_BOX_OFFICE_URL } from '$mocks/data/movies/MOVIE_BOX_OFFICE_URL.ts';
import { MoviesBoxOfficeResponseMock } from '$mocks/data/movies/response/MoviesBoxOfficeResponseMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { describeUnpagedDiscoverPage } from '$test/beds/discover/describeUnpagedDiscoverPage.ts';
import {
  renderUnpagedDiscoverPage,
  type UnpagedDiscoverPage,
} from '$test/beds/discover/renderUnpagedDiscoverPage.ts';
import { captionTags } from '$test/beds/media-card/captionTags.ts';
import { posterGrid } from '$test/beds/media/posterGrid.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { screen, waitFor } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import BoxOfficePage from './BoxOfficePage.svelte';
import type { BoxOfficePageProps } from './BoxOfficePageProps.ts';

// Heretic, which the user's history holds, with an exact revenue, before a
// movie the history does not hold, with none.
const HERETIC_AND_MATRIX: ReadonlyArray<MovieBoxOfficeResponse> = [
  { revenue: 119318775, movie: MovieHereticResponseMock },
  { movie: assertDefined(MoviesBoxOfficeResponseMock.at(1)).movie },
];

const BOX_OFFICE: UnpagedDiscoverPage<BoxOfficePageProps['view']> = {
  component: BoxOfficePage,
  view: { type: 'movie', kind: 'boxoffice' },
  path: '/movies/boxoffice',
  url: MOVIE_BOX_OFFICE_URL,
};

// Opens the box office, answering every read with `body`.
const renderBoxOffice = (
  body: ReadonlyArray<MovieBoxOfficeResponse> = MoviesBoxOfficeResponseMock,
) => renderUnpagedDiscoverPage(BOX_OFFICE, { body });

// Each card's caption tags; none for a card with no caption line.
const captionsOf = (container: HTMLElement) =>
  posterGridCells(container).map((cell) =>
    cell.querySelector('.caption') ? captionTags(cell) : []
  );

describe('section: BoxOfficePage', () => {
  describeUnpagedDiscoverPage({
    page: BOX_OFFICE,
    body: HERETIC_AND_MATRIX,
    unwatched: 'The Matrix',
    link: 'Box Office',
    description:
      'Top 10 grossing movies in the U.S. box office last weekend. Updated every Monday morning.',
    ignoreWatched: { off: [null], fade: [null], hide: [null], pressed: [null] },
    emptyText: 'No box office data this week.',
    retried: MoviesBoxOfficeResponseMock.map(({ movie }) => movie.title),
  });

  it('should draw the ten movies from one read, the first two as the hero pair, headed Movies and titled "Weekend Box Office"', async () => {
    const { container, searches, hooks } = renderBoxOffice();

    await waitFor(() => expect(posterGridCells(container)).toHaveLength(10));
    await (await hooks)();

    expect(searches).toHaveLength(1);
    expect(posterGrid(container)).toHaveAttribute('data-hero', 'true');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Movies',
    );
    expect(document.title).toBe('Weekend Box Office · Trakt Classic');
  });

  it('should caption the first card with its revenue, in dollars', async () => {
    const { container } = renderBoxOffice();

    await waitFor(() =>
      expect(captionsOf(container).at(0)).toEqual(['$29,000,000'])
    );
  });

  it('should caption an exact revenue whole, and leave the caption out of a card with no revenue', async () => {
    const { container } = renderBoxOffice(HERETIC_AND_MATRIX);

    await waitFor(() =>
      expect(captionsOf(container)).toEqual([['$119,318,775'], []])
    );
  });
});
