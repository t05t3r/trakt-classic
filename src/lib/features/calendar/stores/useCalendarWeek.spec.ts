import { weekRange } from '#lib/features/calendar/weekRange.ts';
import type { EyeStates } from '#lib/features/filters/EYE_STATES.ts';
import type { CalendarView } from '#lib/requests/models/CalendarTab.ts';
import { CALENDAR_NOW } from '#mocks/data/calendars/CALENDAR_NOW.ts';
import { CALENDAR_URLS } from '#mocks/data/calendars/CALENDAR_URLS.ts';
import { MATRIX_ROW } from '#mocks/data/calendars/MATRIX_ROW.ts';
import { MY_SHOWS_AND_MOVIES } from '#mocks/data/calendars/MY_SHOWS_AND_MOVIES.ts';
import { NEXT_WEEK } from '#mocks/data/calendars/NEXT_WEEK.ts';
import { NEXT_WEEK_ROW } from '#mocks/data/calendars/NEXT_WEEK_ROW.ts';
import { CalendarMoviesResponseMock } from '#mocks/data/calendars/response/CalendarMoviesResponseMock.ts';
import { MovieHereticMappedMock } from '#mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieMatrixMappedMock } from '#mocks/data/summary/movies/matrix/MovieMatrixMappedMock.ts';
import { THIS_WEEK } from '#mocks/data/calendars/THIS_WEEK.ts';
import { WATCHLIST_URL } from '#mocks/data/sync/WATCHLIST_URL.ts';
import { WATCHED_MOVIES_URL } from '#mocks/data/users/WATCHED_MOVIES_URL.ts';
import { entriesOf } from '#test/beds/calendar/entriesOf.ts';
import { holdCalendarRows } from '#test/beds/calendar/holdCalendarRows.ts';
import { serveCalendarRows } from '#test/beds/calendar/serveCalendarRows.ts';
import { fixNow } from '#test/beds/date/fixNow.ts';
import { kindsOf } from '#test/beds/query/kindsOf.ts';
import { nextOf } from '#test/beds/query/nextOf.ts';
import { useWaitForLateRequests } from '#test/beds/query/useWaitForLateRequests.ts';
import { captureRequests } from '#test/beds/request/captureRequests.ts';
import { holdRequest } from '#test/beds/request/holdRequest.ts';
import { notFound } from '#test/beds/request/notFound.ts';
import { recordSearches } from '#test/beds/request/recordSearches.ts';
import { collectDistinctStates } from '#test/beds/store/collectDistinctStates.ts';
import { collectStates } from '#test/beds/store/collectStates.ts';
import { readingOf } from '#test/beds/store/readingOf.ts';
import { readsAfterParamsChange } from '#test/beds/store/readsAfterParamsChange.ts';
import { renderStore } from '#test/beds/store/renderStore.ts';
import { statusOf } from '#test/beds/store/statusOf.ts';
import { valueObservable } from '#test/beds/store/valueObservable.ts';
import { sum } from '#lib/utils/number/sum.ts';
import { BehaviorSubject, firstValueFrom, map, type Observable, type ObservedValueOf } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { type CalendarWeek, type CalendarWeekInput, useCalendarWeek } from './useCalendarWeek.ts';

type Reading = ObservedValueOf<CalendarWeek['reading']>;

type WeekParams = Partial<{
  view: CalendarView;
  start: string;
  states: EyeStates;
}>;

function serveTwoMovies() {
  serveCalendarRows([...CalendarMoviesResponseMock, MATRIX_ROW]);
}

function readWeekChange({ from, to }: { from: CalendarWeekInput; to: CalendarWeekInput }) {
  const isReady = ({ reading }: CalendarWeek) => nextOf(statusOf(reading), 'ready');

  return readsAfterParamsChange({
    from,
    to,
    store: (week: Observable<CalendarWeekInput>) =>
      useCalendarWeek({ week, states: valueObservable({}) }),
    pick: ({ reading }) =>
      reading.pipe(
        map(({ status, count }) =>
          status.kind === 'ready'
            ? `${status.data.at(0)?.key}: ${count && count.figure}`
            : status.kind,
        ),
      ),
    loadedFrom: isReady,
    loadedTo: isReady,
  });
}

function countsOf({ reading }: CalendarWeek) {
  return collectDistinctStates(reading.pipe(map(({ count }) => count && count.figure)));
}

function daysRead({ status, days }: Reading): string {
  const shown = sum(days.map(({ items }) => items.length));

  return `${status.kind}: ${days.at(0)?.key} to ${
    days.at(-1)?.key
  }, ${days.length} days, ${shown} shown`;
}

function countRead({ status, count, isCountOfShownWeek }: Reading): string {
  const counted =
    count && `${count.view.tab} ${count.range.segment ?? 'this week'}: ${count.figure}`;
  const week = isCountOfShownWeek ? 'shown week' : 'other week';

  return `${status.kind}, ${counted}, ${week}`;
}

function renderWeek({ view = MY_SHOWS_AND_MOVIES, start, states = {} }: WeekParams = {}) {
  return renderStore(() =>
    useCalendarWeek({
      week: valueObservable({ ...view, start }),
      states: valueObservable(states),
    }),
  );
}

async function renderMovingWeek(from: CalendarWeekInput = THIS_WEEK) {
  const week$ = new BehaviorSubject<CalendarWeekInput>(from);
  const states$ = new BehaviorSubject<EyeStates>({});
  const rendered = await renderStore(() => ({
    week: useCalendarWeek({ week: week$, states: states$ }),
    waitForLateRequests: useWaitForLateRequests(),
  }));

  return { week$, states$, ...rendered };
}

async function readWeek(params: WeekParams = {}) {
  const week = await renderWeek(params);
  await nextOf(statusOf(week.reading), 'ready');

  return week;
}

describe('store: useCalendarWeek', () => {
  beforeEach(() => {
    fixNow(CALENDAR_NOW);
  });

  describe('request', () => {
    it.each([
      [MY_SHOWS_AND_MOVIES, undefined, 'GET /calendars/my/media/2024-11-05/9'],
      [
        { target: 'all', tab: 'premieres' } as const,
        '2024-11-20',
        'GET /calendars/all/shows/premieres/2024-11-19/9',
      ],
    ])(
      'should read %j over nine days from the day before the week',
      async (view, start, request) => {
        const requests = await captureRequests(() => readWeek({ view, start }), {
          pathIncludes: '/calendars/',
        });

        expect(requests).toEqual([request]);
      },
    );

    it('should ask for no grouping', async () => {
      const searches = recordSearches(CALENDAR_URLS['shows-movies'], []);

      await readWeek();

      expect(searches.map((search) => search.has('group'))).toEqual([false]);
    });
  });

  it('should hold the range weekRange gives for the start', async () => {
    const { range } = await renderWeek({ start: '2024-11-20' });

    expect(await firstValueFrom(range)).toEqual(
      weekRange({ start: '2024-11-20', today: new Date() }),
    );
  });

  describe('status', () => {
    it('should read loading, then seven empty days as ready', async () => {
      serveCalendarRows([]);
      const { reading } = await renderWeek();
      const kinds = kindsOf(statusOf(reading));

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(ready.data.map(({ key, items }) => [key, items.length])).toEqual([
        ['2024-11-06', 0],
        ['2024-11-07', 0],
        ['2024-11-08', 0],
        ['2024-11-09', 0],
        ['2024-11-10', 0],
        ['2024-11-11', 0],
        ['2024-11-12', 0],
      ]);
      expect(kinds).toEqual(['loading', 'ready']);
    });

    it('should read error when the calendar fails, then ready once a retry lands', async () => {
      serveCalendarRows(notFound);
      const { reading } = await renderWeek();
      const status = statusOf(reading);
      const kinds = kindsOf(status);
      const failed = await nextOf(status, 'error');

      serveCalendarRows([]);
      failed.retry();
      await nextOf(status, 'ready');

      expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
    });
  });

  describe('days', () => {
    it("should read the week's seven dated days while it loads", async () => {
      serveCalendarRows([...CalendarMoviesResponseMock, NEXT_WEEK_ROW]);
      const first = holdCalendarRows();
      const {
        week$,
        week: { reading },
      } = await renderMovingWeek();
      const reads = collectDistinctStates(reading.pipe(map(daysRead)));
      await first.requested;

      expect(reads).toEqual(['loading: 2024-11-06 to 2024-11-12, 7 days, 0 shown']);

      first.release();
      await nextOf(statusOf(reading), 'ready');
      const moved = holdCalendarRows();
      week$.next(NEXT_WEEK);
      await moved.requested;

      expect(reads).toEqual([
        'loading: 2024-11-06 to 2024-11-12, 7 days, 0 shown',
        'ready: 2024-11-06 to 2024-11-12, 7 days, 1 shown',
        'loading: 2024-11-13 to 2024-11-19, 7 days, 0 shown',
      ]);
    });
  });

  describe('count', () => {
    it.each([
      [{}, 2],
      [{ watched: 'fade' }, 2],
      [{ watched: 'hide' }, 1],
      [{ watchlisted: 'hide' }, 1],
    ] as const)('should count the entries shown under %j: %i', async (states, count) => {
      serveTwoMovies();
      const { reading } = await renderWeek({ states });

      expect((await readingOf(reading, 'count'))?.figure).toBe(count);
    });

    it('should count undefined while the calendar loads', async () => {
      serveTwoMovies();
      const calendar = holdCalendarRows();
      const week = await renderWeek();
      const counts = countsOf(week);
      await calendar.requested;

      expect(counts).toEqual([undefined]);

      calendar.release();
      await nextOf(statusOf(week.reading), 'ready');

      expect(counts).toEqual([undefined, 2]);
    });

    it('should count null once the calendar fails', async () => {
      serveCalendarRows(notFound);
      const week = await renderWeek();
      const counts = countsOf(week);

      await nextOf(statusOf(week.reading), 'error');

      expect(counts).toEqual([undefined, null]);
    });
  });

  describe('a new week', () => {
    const THIS_WEEK_DATED: CalendarWeekInput = {
      ...THIS_WEEK,
      start: '2024-11-06',
    };

    it("should keep the last count, tagged with its week and read as another week's, while a new week loads", async () => {
      serveCalendarRows([...CalendarMoviesResponseMock, NEXT_WEEK_ROW]);
      const {
        week$,
        week: { reading },
      } = await renderMovingWeek();
      const reads = collectDistinctStates(reading.pipe(map(countRead)));
      await nextOf(statusOf(reading), 'ready');
      const moved = holdCalendarRows();

      week$.next(NEXT_WEEK);
      await moved.requested;

      expect(reads).toEqual([
        'loading, undefined, other week',
        'ready, shows-movies this week: 1, shown week',
        'loading, shows-movies this week: 1, other week',
      ]);

      moved.release();
      await nextOf(statusOf(reading), 'ready');

      expect(reads.at(-1)).toBe('ready, shows-movies 2024-11-13: 1, shown week');
    });

    it.each([
      ['tab', { target: 'my', tab: 'movies', start: undefined }],
      ['target', { target: 'all', tab: 'shows', start: undefined }],
    ] as const)(
      "should say a count kept while another %s's same week loads is another week's",
      async (_, moved) => {
        serveCalendarRows([], 'shows');
        const {
          week$,
          week: { reading },
        } = await renderMovingWeek({
          target: 'my',
          tab: 'shows',
          start: undefined,
        });
        const reads = collectDistinctStates(reading.pipe(map(countRead)));
        await nextOf(statusOf(reading), 'ready');
        const held = holdCalendarRows(moved.tab);

        week$.next(moved);
        await held.requested;

        expect(reads.at(-1)).toBe('loading, shows this week: 0, other week');
      },
    );

    it.each([
      [{ watched: 'fade' }, WATCHED_MOVIES_URL, 'ready, shows-movies this week: 2, shown week'],
      [{ watched: 'hide' }, WATCHED_MOVIES_URL, 'ready, shows-movies this week: 1, shown week'],
      [{ watchlisted: 'hide' }, WATCHLIST_URL, 'ready, shows-movies this week: 1, shown week'],
    ] as const)(
      "should say a count kept while %j waits for its store is another week's",
      async (states, url, ready) => {
        serveTwoMovies();
        const store = holdRequest({ method: 'get', url });
        const {
          states$,
          week: { reading },
        } = await renderMovingWeek();
        const reads = collectDistinctStates(reading.pipe(map(countRead)));
        await nextOf(statusOf(reading), 'ready');

        states$.next(states);

        expect(reads.slice(-2)).toEqual([
          'ready, shows-movies this week: 2, shown week',
          'loading, shows-movies this week: 2, other week',
        ]);

        store.release();
        await nextOf(statusOf(reading), 'ready');

        expect(reads.at(-1)).toBe(ready);
      },
    );

    it('should request and read the next week once the start moves', async () => {
      serveCalendarRows([...CalendarMoviesResponseMock, NEXT_WEEK_ROW]);
      const reads: string[] = [];

      const requests = await captureRequests(
        async () => {
          reads.push(
            ...(await readWeekChange({
              from: THIS_WEEK,
              to: NEXT_WEEK,
            })),
          );
        },
        { pathIncludes: '/calendars/' },
      );

      expect(requests).toEqual([
        'GET /calendars/my/media/2024-11-05/9',
        'GET /calendars/my/media/2024-11-12/9',
      ]);
      expect(reads).toEqual(['loading', '2024-11-13: 1']);
    });

    it('should request and read the new tab once the tab moves', async () => {
      serveTwoMovies();
      serveCalendarRows([MATRIX_ROW], 'movies');
      const reads: string[] = [];

      const requests = await captureRequests(
        async () => {
          reads.push(
            ...(await readWeekChange({
              from: THIS_WEEK,
              to: { target: 'my', tab: 'movies', start: undefined },
            })),
          );
        },
        { pathIncludes: '/calendars/' },
      );

      expect(requests).toEqual([
        'GET /calendars/my/media/2024-11-05/9',
        'GET /calendars/my/movies/2024-11-05/9',
      ]);
      expect(reads).toEqual(['loading', '2024-11-06: 1']);
    });

    it('should read each week on its own days once the start moves back to a week it has read', async () => {
      serveCalendarRows([...CalendarMoviesResponseMock, NEXT_WEEK_ROW]);
      const {
        week$,
        week: { reading },
        waitForLateRequests,
      } = await renderMovingWeek();
      const firstDays = collectDistinctStates(
        reading.pipe(
          map(({ status }) =>
            status.kind === 'ready'
              ? `${week$.value.start}: ${status.data.at(0)?.key}`
              : status.kind,
          ),
        ),
      );
      await nextOf(statusOf(reading), 'ready');
      week$.next(NEXT_WEEK);
      await nextOf(statusOf(reading), 'ready');
      await waitForLateRequests();

      week$.next(THIS_WEEK);
      await waitForLateRequests();

      expect(firstDays.filter((read) => read !== 'loading')).toEqual([
        'undefined: 2024-11-06',
        '2024-11-13: 2024-11-13',
        'undefined: 2024-11-06',
      ]);
    });

    it('should read the new today once the week moves after midnight', async () => {
      serveCalendarRows([]);
      serveCalendarRows([], 'movies');
      const {
        week$,
        week: { range, reading },
      } = await renderMovingWeek();
      await nextOf(statusOf(reading), 'ready');

      fixNow(new Date('2024-11-07T12:00:00.000Z'));
      week$.next({ target: 'my', tab: 'movies', start: undefined });
      const ready = await nextOf(statusOf(reading), 'ready');
      const { request } = await firstValueFrom(range);

      expect(request.startDate).toBe('2024-11-06');
      expect(ready.data.at(0)?.key).toBe('2024-11-07');
      expect(ready.data.filter(({ isToday }) => isToday).map(({ key }) => key)).toEqual([
        '2024-11-07',
      ]);
    });

    it('should read no new range and request nothing once an equal week comes again', async () => {
      serveCalendarRows([]);
      const {
        week$,
        week: { range, reading },
        waitForLateRequests,
      } = await renderMovingWeek();
      const ranges = collectStates(range);
      await nextOf(statusOf(reading), 'ready');
      await waitForLateRequests();

      const requests = await captureRequests(
        async () => {
          week$.next(THIS_WEEK);
          await waitForLateRequests();
        },
        { pathIncludes: '/calendars/' },
      );

      expect(ranges).toHaveLength(1);
      expect(requests).toEqual([]);
    });

    it.each([
      ['bare', 'with its start', THIS_WEEK, THIS_WEEK_DATED],
      ['with its start', 'bare', THIS_WEEK_DATED, THIS_WEEK],
    ] as const)(
      'should stay ready and request nothing once this week %s comes %s',
      async (_, __, from, to) => {
        serveCalendarRows([...CalendarMoviesResponseMock, NEXT_WEEK_ROW]);
        const {
          week$,
          week: { reading },
          waitForLateRequests,
        } = await renderMovingWeek(from);
        const reads = collectDistinctStates(reading.pipe(map(daysRead)));
        await nextOf(statusOf(reading), 'ready');
        await waitForLateRequests();

        const requests = await captureRequests(
          async () => {
            week$.next(to);
            await waitForLateRequests();
          },
          { pathIncludes: '/calendars/' },
        );

        expect(reads).toEqual([
          'loading: 2024-11-06 to 2024-11-12, 7 days, 0 shown',
          'ready: 2024-11-06 to 2024-11-12, 7 days, 1 shown',
        ]);
        expect(requests).toEqual([]);
      },
    );

    it('should read the new today and request nothing once a week opened the day before its start comes bare after midnight', async () => {
      fixNow(new Date('2024-11-06T23:50:00.000Z'));
      serveCalendarRows([]);
      const {
        week$,
        week: { reading },
        waitForLateRequests,
      } = await renderMovingWeek({ ...THIS_WEEK, start: '2024-11-07' });
      const todays = collectDistinctStates(
        reading.pipe(
          map(
            ({ status, days }) =>
              `${status.kind}: ${days.filter(({ isToday }) => isToday).map(({ key }) => key)}`,
          ),
        ),
      );
      await nextOf(statusOf(reading), 'ready');
      await waitForLateRequests();

      fixNow(new Date('2024-11-07T00:10:00.000Z'));
      const requests = await captureRequests(
        async () => {
          week$.next(THIS_WEEK);
          await waitForLateRequests();
        },
        { pathIncludes: '/calendars/' },
      );

      expect(todays.at(-1)).toBe('ready: 2024-11-07');
      expect(requests).toEqual([]);
    });
  });

  describe('eye', () => {
    it.each([
      [{ watched: 'fade' }, WATCHED_MOVIES_URL],
      [{ watched: 'hide' }, WATCHED_MOVIES_URL],
      [{ watchlisted: 'hide' }, WATCHLIST_URL],
    ] as const)(
      'should read loading under %j until the store it needs is known',
      async (states, url) => {
        serveTwoMovies();
        const store = holdRequest({ method: 'get', url });
        const { filtered, unfiltered } = await renderStore(() => ({
          filtered: useCalendarWeek({
            week: valueObservable(THIS_WEEK),
            states: valueObservable(states),
          }),
          unfiltered: useCalendarWeek({
            week: valueObservable(THIS_WEEK),
            states: valueObservable({}),
          }),
        }));
        const kinds = kindsOf(statusOf(filtered.reading));

        await store.requested;
        await nextOf(statusOf(unfiltered.reading), 'ready');

        expect(kinds).toEqual(['loading']);

        store.release();
        await nextOf(statusOf(filtered.reading), 'ready');

        expect(kinds).toEqual(['loading', 'ready']);
      },
    );

    it.each([
      [
        {},
        [
          { entry: MovieMatrixMappedMock.key, isFaded: false },
          { entry: MovieHereticMappedMock.key, isFaded: false },
        ],
      ],
      [
        { watched: 'fade' },
        [
          { entry: MovieMatrixMappedMock.key, isFaded: false },
          { entry: MovieHereticMappedMock.key, isFaded: true },
        ],
      ],
      [{ watched: 'hide' }, [{ entry: MovieMatrixMappedMock.key, isFaded: false }]],
      [
        { watchlisted: 'fade' },
        [
          { entry: MovieMatrixMappedMock.key, isFaded: true },
          { entry: MovieHereticMappedMock.key, isFaded: false },
        ],
      ],
      [{ watchlisted: 'hide' }, [{ entry: MovieHereticMappedMock.key, isFaded: false }]],
    ] as const)(
      'should show a watched movie and one on the watchlist under %j',
      async (states, items) => {
        serveTwoMovies();
        const { reading } = await readWeek({ states });

        const ready = await nextOf(statusOf(reading), 'ready');

        expect(entriesOf(ready.data).filter(({ entries }) => entries.length > 0)).toEqual([
          { key: '2024-11-08', entries: items },
        ]);
      },
    );

    it('should keep the day hide empties of its one watched movie in the seven days, with no entries', async () => {
      serveCalendarRows(CalendarMoviesResponseMock);
      const { reading } = await readWeek({ states: { watched: 'hide' } });

      const ready = await nextOf(statusOf(reading), 'ready');

      expect(entriesOf(ready.data)).toEqual([
        { key: '2024-11-06', entries: [] },
        { key: '2024-11-07', entries: [] },
        { key: '2024-11-08', entries: [] },
        { key: '2024-11-09', entries: [] },
        { key: '2024-11-10', entries: [] },
        { key: '2024-11-11', entries: [] },
        { key: '2024-11-12', entries: [] },
      ]);
    });
  });
});
