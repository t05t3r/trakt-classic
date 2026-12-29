import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { CALENDAR_NOW } from '$mocks/data/calendars/CALENDAR_NOW.ts';
import { CALENDAR_URLS } from '$mocks/data/calendars/CALENDAR_URLS.ts';
import { MATRIX_ROW } from '$mocks/data/calendars/MATRIX_ROW.ts';
import { NEXT_WEEK } from '$mocks/data/calendars/NEXT_WEEK.ts';
import { NEXT_WEEK_ROW } from '$mocks/data/calendars/NEXT_WEEK_ROW.ts';
import { CalendarMoviesResponseMock } from '$mocks/data/calendars/response/CalendarMoviesResponseMock.ts';
import { THIS_WEEK } from '$mocks/data/calendars/THIS_WEEK.ts';
import { MovieMatrixResponseMock } from '$mocks/data/summary/movies/matrix/MovieMatrixResponseMock.ts';
import { SYNC_HISTORY_URL } from '$mocks/data/sync/SYNC_HISTORY_URL.ts';
import { WATCHED_MOVIES_URL } from '$mocks/data/users/WATCHED_MOVIES_URL.ts';
import { settledButton } from '$test/beds/buttons/settledButton.ts';
import { holdCalendarRows } from '$test/beds/calendar/holdCalendarRows.ts';
import { serveCalendarRows } from '$test/beds/calendar/serveCalendarRows.ts';
import { renderComponent } from '$test/beds/component/renderComponent.ts';
import { fixNow } from '$test/beds/date/fixNow.ts';
import { skippedHeadings } from '$test/beds/dom/skippedHeadings.ts';
import { hrefsOf } from '$test/beds/dom/hrefsOf.ts';
import { pendingSpinnerOf } from '$test/beds/feedback/pendingSpinnerOf.ts';
import { REMOVALS } from '$test/beds/focus/REMOVALS.ts';
import { serveMoviePlays } from '$test/beds/media-actions/serveMoviePlays.ts';
import { posterCards } from '$test/beds/media/posterCards.ts';
import { posterGridCells } from '$test/beds/media/posterGridCells.ts';
import { openEyeMenu } from '$test/beds/menus/openEyeMenu.ts';
import { pressMenuCheckbox } from '$test/beds/menus/pressMenuCheckbox.ts';
import { stubClientRects } from '$test/beds/menus/stubClientRects.ts';
import { failOnce } from '$test/beds/request/failOnce.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';
import { holdPost } from '$test/beds/request/holdPost.ts';
import { recordWrites } from '$test/beds/request/recordWrites.ts';
import { followNavigations } from '$test/beds/url/followNavigations.svelte.ts';
import { lastReplace } from '$test/beds/url/lastReplace.ts';
import { openAt } from '$test/beds/url/openAt.ts';
import { fireEvent, screen, waitFor, within } from '@testing-library/svelte';
import { userEvent } from '@testing-library/user-event';
import type { HotReleaseResponse } from '@trakt/api';
import { beforeEach, describe, expect, it } from 'vitest';
import CalendarPage from './CalendarPage.svelte';
import type { CalendarPageProps } from './CalendarPageProps.ts';

type Week = CalendarPageProps['week'];

const ONE_ITEM = '1 item airing between 6 November 2024 and 13 November 2024.';

const countLine = () =>
  screen.queryByRole('heading', { level: 2, name: / between / });

const separators = (container: HTMLElement) => [
  ...container.querySelectorAll('.trakt-date-separator'),
];

const weekOf = (container: HTMLElement) =>
  container.querySelector('.trakt-calendar-week');

function renderPage(week: Week = THIS_WEEK) {
  return renderComponent(CalendarPage, { props: { week } });
}

describe('section: CalendarPage', () => {
  beforeEach(() => {
    fixNow(CALENDAR_NOW);
  });

  describe('count line', () => {
    it.each(
      [
        [THIS_WEEK, CalendarMoviesResponseMock, ONE_ITEM],
        [
          { target: 'all', tab: 'movies', start: undefined },
          [...CalendarMoviesResponseMock, MATRIX_ROW],
          '2 movies premiering between 6 November 2024 and 13 November 2024.',
        ],
      ] as const,
    )('should count %j as its tab does, the figure in bold', async (
      week,
      rows,
      line,
    ) => {
      serveCalendarRows(rows, week.tab);
      renderPage(week);

      await waitFor(() => expect(countLine()).toHaveTextContent(line));
      const figure = within(assertDefined(countLine()))
        .getByText(/^\d+$/);
      expect(figure.tagName).toBe('B');
    });

    it('should show no count line and title the document Calendar until the count is known', async () => {
      serveCalendarRows(CalendarMoviesResponseMock);
      const calendar = holdCalendarRows();
      renderPage();
      await calendar.requested;

      expect(countLine()).toBeNull();
      expect(document.title).toBe('Calendar · Trakt Classic');

      calendar.release();

      await waitFor(() =>
        expect(document.title).toBe(`${ONE_ITEM} · Trakt Classic`)
      );
      expect(countLine()).toHaveTextContent(ONE_ITEM);
    });

    it('should keep the last count line but title the document Calendar while a new week loads', async () => {
      serveCalendarRows([...CalendarMoviesResponseMock, NEXT_WEEK_ROW]);
      const { rerender } = renderPage();
      await waitFor(() => expect(countLine()).toHaveTextContent(ONE_ITEM));
      const moved = holdCalendarRows();

      await rerender({ week: NEXT_WEEK });
      await moved.requested;

      expect(countLine()).toHaveTextContent(ONE_ITEM);
      expect(document.title).toBe('Calendar · Trakt Classic');

      moved.release();

      const next =
        '1 item airing between 13 November 2024 and 20 November 2024.';
      await waitFor(() => expect(countLine()).toHaveTextContent(next));
      expect(document.title).toBe(`${next} · Trakt Classic`);
    });

    it("should title the document Calendar while another tab's same week loads", async () => {
      serveCalendarRows(CalendarMoviesResponseMock);
      const { rerender } = renderPage();
      await waitFor(() => expect(countLine()).toHaveTextContent(ONE_ITEM));
      const moved = holdCalendarRows('movies');

      await rerender({ week: { ...THIS_WEEK, tab: 'movies' } });
      await moved.requested;

      expect(countLine()).toHaveTextContent(ONE_ITEM);
      expect(document.title).toBe('Calendar · Trakt Classic');
    });

    it("should title the document Calendar while All's same tab and week loads", async () => {
      const line =
        '0 episodes airing between 6 November 2024 and 13 November 2024.';
      serveCalendarRows([], 'shows');
      const { rerender } = renderPage({ ...THIS_WEEK, tab: 'shows' });
      await waitFor(() => expect(countLine()).toHaveTextContent(line));
      const moved = holdCalendarRows('shows');

      await rerender({
        week: { target: 'all', tab: 'shows', start: undefined },
      });
      await moved.requested;

      expect(countLine()).toHaveTextContent(line);
      expect(document.title).toBe('Calendar · Trakt Classic');
    });
  });

  describe('headings', () => {
    // A collapsed sidenav hides every heading in it but its own.
    const calendarHeading = () =>
      screen.queryByRole('heading', { level: 2, name: 'Calendar' });

    it('should skip no level, the section named Calendar until the count line names it', async () => {
      serveCalendarRows(CalendarMoviesResponseMock);
      const calendar = holdCalendarRows();
      renderPage();
      await calendar.requested;

      expect(calendarHeading()).toHaveClass('sidenav-subheading');
      expect(skippedHeadings()).toEqual([]);

      calendar.release();

      await waitFor(() => expect(countLine()).toHaveTextContent(ONE_ITEM));
      expect(calendarHeading()).toBeNull();
      expect(skippedHeadings()).toEqual([]);
    });

    it('should skip no level, the section named Calendar, after a failed load', async () => {
      failOnce(CALENDAR_URLS['shows-movies']);
      renderPage();
      await screen.findByRole('button', { name: 'Retry' });

      expect(calendarHeading()).toHaveClass('sidenav-subheading');
      expect(skippedHeadings()).toEqual([]);
    });
  });

  it('should title the document Calendar while the history loads under a newly pressed hide', async () => {
    stubClientRects();
    followNavigations('/calendars');
    serveCalendarRows([...CalendarMoviesResponseMock, MATRIX_ROW]);
    const history = holdRequest({ method: 'get', url: WATCHED_MOVIES_URL });
    renderPage();
    const two = '2 items airing between 6 November 2024 and 13 November 2024.';
    await waitFor(() => expect(document.title).toBe(`${two} · Trakt Classic`));
    await openEyeMenu();

    await pressMenuCheckbox('Hide Watched');

    await waitFor(() =>
      expect(document.title).toBe('Calendar · Trakt Classic')
    );
    expect(countLine()).toHaveTextContent(two);

    history.release();

    await waitFor(() =>
      expect(document.title).toBe(`${ONE_ITEM} · Trakt Classic`)
    );
  });

  describe('while the week loads', () => {
    it("should head the week's seven days with their dates and show no empty box", async () => {
      serveCalendarRows(CalendarMoviesResponseMock);
      const calendar = holdCalendarRows();
      const { container } = renderPage();
      await calendar.requested;

      expect(separators(container).map(({ textContent }) => textContent))
        .toEqual([
          '6 November Wednesday',
          '7 November Thursday',
          '8 November Friday',
          '9 November Saturday',
          '10 November Sunday',
          '11 November Monday',
          '12 November Tuesday',
        ]);
      expect(screen.queryByText('Nothing on this day.')).toBeNull();
    });

    it('should show the spinner and mark the week busy until the week is read', async () => {
      serveCalendarRows(CalendarMoviesResponseMock);
      const calendar = holdCalendarRows();
      const { container } = renderPage();
      await calendar.requested;

      expect(pendingSpinnerOf(container)).not.toBeNull();
      expect(weekOf(container)).toHaveAttribute('aria-busy', 'true');

      calendar.release();

      await waitFor(() => expect(pendingSpinnerOf(container)).toBeNull());
      expect(weekOf(container)).toHaveAttribute('aria-busy', 'false');
    });
  });

  describe('days', () => {
    it.each([
      { state: 'watched', faded: ['Heretic'] },
      { state: 'watchlisted', faded: ['The Matrix'] },
    ])(
      "should fade $faded under the eye's fade of $state",
      async ({ state, faded }) => {
        openAt(`/calendars?fade=${state}`);
        serveCalendarRows([...CalendarMoviesResponseMock, MATRIX_ROW]);
        const { container } = renderPage();

        await waitFor(() => expect(posterCards(container)).toHaveLength(2));
        expect(posterCards(container)).toEqual(
          ['The Matrix', 'Heretic'].map((name) => ({
            name,
            isFaded: faded.includes(name),
          })),
        );
      },
    );

    it('should show the error box with a retry in place of the days, then the days once it lands, the focus held on the week', async () => {
      serveCalendarRows(CalendarMoviesResponseMock);
      failOnce(CALENDAR_URLS['shows-movies']);
      const { container } = renderPage();
      const retry = await screen.findByRole('button', { name: 'Retry' });

      expect(screen.getByText("Couldn't load this section.")).toBeVisible();
      expect(separators(container)).toEqual([]);

      // A click that focuses nothing, so only the error box's fallback keeps the focus on the week.
      await fireEvent.click(retry);

      await waitFor(() => expect(countLine()).toHaveTextContent(ONE_ITEM));
      expect(separators(container)).toHaveLength(7);
      expect(screen.queryByRole('button', { name: 'Retry' })).toBeNull();
      expect(weekOf(container)).toHaveFocus();
    });
  });

  describe('a card that leaves under the hide', () => {
    // An unwatched released movie of its own, so the hide shows it and Watch adds a play.
    const movieRow = (id: number, released: string): HotReleaseResponse => ({
      released,
      movie: {
        ...MovieMatrixResponseMock,
        title: `Movie ${id}`,
        ids: { ...MovieMatrixResponseMock.ids, trakt: id, slug: `movie-${id}` },
      },
    });

    it.each(REMOVALS)(
      "should hand the focus to the next card's first control, on the next day, where removal $removal",
      async ({ emulate }) => {
        openAt('/calendars?hide=watched');
        serveCalendarRows([
          movieRow(1, '2024-11-07'),
          movieRow(2, '2024-11-09'),
        ]);
        const writes = recordWrites();
        const write = holdPost(SYNC_HISTORY_URL);
        const { container } = renderPage();
        await waitFor(() => expect(posterGridCells(container)).toHaveLength(2));
        const [first, second] = posterGridCells(container);
        const leaving = assertDefined(first);
        const next = assertDefined(second);
        const watch = await settledButton('Mark "Movie 1" as watched', leaving);
        emulate();

        serveMoviePlays([1]);
        watch.focus();
        await userEvent.keyboard('{Enter}');
        await write.requested;
        write.release();

        await waitFor(() => expect(leaving.isConnected).toBe(false));
        expect(within(next).getAllByRole('link', { name: 'Movie 2' }).at(0))
          .toHaveFocus();
        expect(writes).toEqual(['POST /sync/history']);
      },
    );
  });

  describe('eye', () => {
    it('should write a pressed eye state', async () => {
      stubClientRects();
      openAt('/calendars');
      renderPage();
      await openEyeMenu();

      await pressMenuCheckbox('Fade Watched');

      await waitFor(() =>
        expect(lastReplace()).toBe('/calendars?fade=watched')
      );
    });
  });

  describe('links', () => {
    it("should link the carets and the week links to the weeks either side, keeping the eye's hide and a param the page does not know", () => {
      openAt('/calendars?hide=watched&ref=feed');
      renderPage();

      expect(hrefsOf('Previous week')).toEqual([
        '/calendars/my/shows-movies/2024-10-30?hide=watched&ref=feed',
        '/calendars/my/shows-movies/2024-10-30?hide=watched&ref=feed',
      ]);
      expect(hrefsOf('Next week')).toEqual([
        '/calendars/my/shows-movies/2024-11-13?hide=watched&ref=feed',
        '/calendars/my/shows-movies/2024-11-13?hide=watched&ref=feed',
      ]);
    });

    it("should link each tab to the same week, keeping the eye's fade and a param the page does not know", () => {
      openAt('/calendars/movies/2024-11-13?fade=watched&ref=feed');
      renderPage({ target: 'all', tab: 'movies', start: '2024-11-13' });

      expect(hrefsOf('Premieres')).toEqual([
        '/calendars/my/premieres/2024-11-13?fade=watched&ref=feed',
        '/calendars/premieres/2024-11-13?fade=watched&ref=feed',
      ]);
    });

    it("should mark the week's own tab as the current page", () => {
      renderPage({ target: 'all', tab: 'movies', start: undefined });

      const current = screen.getAllByRole('link', { current: 'page' });
      expect(current.map((link) => link.getAttribute('href')))
        .toEqual(['/calendars/movies']);
    });
  });
});
