import { useQuery } from '$lib/features/query/useQuery.ts';
import type {
  CalendarTab,
  CalendarView,
} from '$lib/requests/models/CalendarTab.ts';
import { InvalidateAction } from '$lib/requests/models/InvalidateAction.ts';
import { assertDefined } from '$lib/utils/assert/assertDefined.ts';
import { CalendarMediaMappedMock } from '$mocks/data/calendars/mapped/CalendarMediaMappedMock.ts';
import { CALENDAR_URLS } from '$mocks/data/calendars/CALENDAR_URLS.ts';
import { MY_SHOWS_AND_MOVIES } from '$mocks/data/calendars/MY_SHOWS_AND_MOVIES.ts';
import { CalendarMoviesResponseMock } from '$mocks/data/calendars/response/CalendarMoviesResponseMock.ts';
import { SILO_ROW } from '$mocks/data/calendars/SILO_ROW.ts';
import { EpisodeSiloResponseMock } from '$mocks/data/summary/episodes/silo/response/EpisodeSiloResponseMock.ts';
import { serveCalendarRows } from '$test/beds/calendar/serveCalendarRows.ts';
import { createTestBedQuery } from '$test/beds/query/createTestBedQuery.ts';
import { observeInvalidation } from '$test/beds/query/observeInvalidation.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { describe, expect, it } from 'vitest';
import { calendarQuery } from './calendarQuery.ts';

const MOVIE_ROW = assertDefined(CalendarMoviesResponseMock.at(0));

const MY_THREE_WEEKS = calendarQuery({
  ...MY_SHOWS_AND_MOVIES,
  startDate: '2026-07-06',
  days: 21,
  group: true,
});

async function readCalendar(query = MY_THREE_WEEKS) {
  const result = await runQuery({
    factory: () => createTestBedQuery(query),
    waitFor: (result) => result.isSuccess,
  });

  return result.data;
}

function readWeek(view: CalendarView, { group = false } = {}) {
  return readCalendar(
    calendarQuery({ ...view, startDate: '2026-07-06', days: 9, group }),
  );
}

async function searchOf(view: CalendarView, { group = false } = {}) {
  const searches = recordSearches(CALENDAR_URLS[view.tab], []);

  await readWeek(view, { group });

  return searches.at(-1);
}

const ROUTES_WITHOUT_GROUP: ReadonlyArray<CalendarTab> = [
  'premieres',
  'new-shows',
  'finales',
  'movies',
  'streaming',
  'dvd',
];

describe('calendarQuery', () => {
  it.each(
    [
      { tab: 'shows-movies', route: 'media' },
      { tab: 'shows', route: 'shows' },
      { tab: 'premieres', route: 'shows/premieres' },
      { tab: 'new-shows', route: 'shows/new' },
      { tab: 'finales', route: 'shows/finales' },
      { tab: 'movies', route: 'movies' },
      { tab: 'streaming', route: 'streaming' },
      { tab: 'dvd', route: 'dvd' },
    ] as const,
  )(
    'should request the $tab tab from the $route calendar for the target and the range',
    async ({ tab, route }) => {
      const requests = await captureRequests(
        () => readWeek({ target: 'my', tab }),
        { pathIncludes: '/calendars/' },
      );

      expect(requests).toEqual([`GET /calendars/my/${route}/2026-07-06/9`]);
    },
  );

  it('should request All · Shows with no filter param and no cap', async () => {
    const searches = recordSearches(CALENDAR_URLS.shows, []);

    const requests = await captureRequests(
      () => readWeek({ target: 'all', tab: 'shows' }),
      { pathIncludes: '/calendars/' },
    );

    expect(requests).toEqual(['GET /calendars/all/shows/2026-07-06/9']);
    expect(searches.map((search) => Object.fromEntries(search))).toEqual([{
      extended: 'full,images',
      marker: expect.any(String),
    }]);
  });

  it.each(['shows-movies', 'shows'] as const)(
    'should send group=day on the %s tab when asked',
    async (tab) => {
      const search = await searchOf({ target: 'my', tab }, { group: true });

      expect(search?.get('group')).toBe('day');
    },
  );

  it.each(['shows-movies', 'shows'] as const)(
    'should send no group on the %s tab when not asked',
    async (tab) => {
      const search = await searchOf({ target: 'my', tab });

      expect(search?.has('group')).toBe(false);
    },
  );

  it.each(ROUTES_WITHOUT_GROUP)(
    'should send no group on a route other than media and shows, even when group is true: %s',
    async (tab) => {
      const search = await searchOf({ target: 'my', tab }, { group: true });

      expect(search?.has('group')).toBe(false);
    },
  );

  it('should give each group setting a cache entry of its own', () => {
    const params = {
      ...MY_SHOWS_AND_MOVIES,
      startDate: '2026-07-06',
      days: 9,
    };

    expect(calendarQuery({ ...params, group: true }).queryKey)
      .not.toEqual(calendarQuery({ ...params, group: false }).queryKey);
  });

  it.each(ROUTES_WITHOUT_GROUP)(
    'should share one cache entry between both group settings on a route that takes none: %s',
    (tab) => {
      const params = {
        target: 'my',
        tab,
        startDate: '2026-07-06',
        days: 9,
      } as const;

      expect(calendarQuery({ ...params, group: true }).queryKey)
        .toEqual(calendarQuery({ ...params, group: false }).queryKey);
    },
  );

  it('should map a show route row to an episode entry', async () => {
    const result = await readWeek({ target: 'all', tab: 'premieres' });

    expect(result).toEqual(CalendarMediaMappedMock.slice(0, 1));
  });

  it('should map a movie route row to a movie entry', async () => {
    const result = await readWeek({ target: 'all', tab: 'streaming' });

    expect(result).toEqual(CalendarMediaMappedMock.slice(1));
  });

  it('should map episode and movie rows to calendar entries', async () => {
    const result = await readCalendar();

    expect(result).toEqual(CalendarMediaMappedMock);
  });

  it('should map an episode row whose movie key is null', async () => {
    serveCalendarRows([{ ...SILO_ROW, movie: null, released: null }]);

    const result = await readCalendar();

    expect(result).toEqual(CalendarMediaMappedMock.slice(0, 1));
  });

  it('should drop an episode row without a show', async () => {
    serveCalendarRows([{ ...SILO_ROW, show: null }, MOVIE_ROW]);

    const result = await readCalendar();

    expect(result?.map((entry) => entry.kind)).toEqual(['movie']);
  });

  it('should drop a movie row without a release date', async () => {
    serveCalendarRows([SILO_ROW, { ...MOVIE_ROW, released: null }]);

    const result = await readCalendar();

    expect(result?.map((entry) => entry.kind)).toEqual(['episode']);
  });

  it.each([
    '',
    'not a date',
    '2026-7-10',
    '2026-07-10 ',
    '2026-02-30',
    '0000-01-01',
  ])(
    'should drop a movie row whose release date %j is not a calendar date',
    async (released) => {
      serveCalendarRows([SILO_ROW, { ...MOVIE_ROW, released }]);

      const result = await readCalendar();

      expect(result?.map((entry) => entry.kind)).toEqual(['episode']);
    },
  );

  it('should drop an episode row with neither air date', async () => {
    serveCalendarRows([
      {
        ...SILO_ROW,
        first_aired: null,
        episode: { ...EpisodeSiloResponseMock, first_aired: null },
      },
      MOVIE_ROW,
    ]);

    const result = await readCalendar();

    expect(result?.map((entry) => entry.kind)).toEqual(['movie']);
  });

  it.each(['', 'not a date'])(
    'should drop an episode row whose air date %j does not parse',
    async (firstAired) => {
      serveCalendarRows([
        { ...SILO_ROW, first_aired: firstAired },
        MOVIE_ROW,
      ]);

      const result = await readCalendar();

      expect(result?.map((entry) => entry.kind)).toEqual(['movie']);
    },
  );

  it("should air an episode at the row's date over the episode's", async () => {
    serveCalendarRows([{
      ...SILO_ROW,
      first_aired: '2023-05-06T03:00:00.000Z',
    }]);

    const [entry] = await readCalendar() ?? [];

    expect(entry?.kind === 'episode' && entry.airsAt)
      .toEqual(new Date('2023-05-06T03:00:00.000Z'));
  });

  it("should air an episode at the episode's date when the row has none", async () => {
    serveCalendarRows([{
      ...SILO_ROW,
      first_aired: null,
      episode: {
        ...EpisodeSiloResponseMock,
        first_aired: '2023-05-07T02:00:00.000Z',
      },
    }]);

    const [entry] = await readCalendar() ?? [];

    expect(entry?.kind === 'episode' && entry.airsAt)
      .toEqual(new Date('2023-05-07T02:00:00.000Z'));
  });

  it("should keep a grouped row's episodes nested on one entry", async () => {
    serveCalendarRows([{
      ...SILO_ROW,
      episode: {
        ...EpisodeSiloResponseMock,
        episode_type: 'multiple_episodes',
        episodes: [
          EpisodeSiloResponseMock,
          {
            ...EpisodeSiloResponseMock,
            number: 2,
            ids: { ...EpisodeSiloResponseMock.ids, trakt: 5165668 },
          },
        ],
      },
    }]);

    const result = await readCalendar();
    const [entry] = result ?? [];

    expect(result).toHaveLength(1);
    expect(entry?.kind === 'episode' && entry.episode.type)
      .toBe('multiple_episodes');
    expect(entry?.kind === 'episode' && entry.episodes?.map(({ key }) => key))
      .toEqual(['episode-5165667', 'episode-5165668']);
  });

  it("should date a movie by the row's release, not the movie's", async () => {
    serveCalendarRows([{ ...MOVIE_ROW, released: '2025-01-10' }]);

    const [entry] = await readCalendar() ?? [];

    expect(entry?.kind === 'movie' && entry.releasedOn).toBe('2025-01-10');
  });

  it.each([
    InvalidateAction.Watchlisted('show'),
    InvalidateAction.Watchlisted('movie'),
    InvalidateAction.Watchlisted('season'),
    InvalidateAction.Watchlisted('episode'),
    InvalidateAction.MarkAsWatched('episode'),
    InvalidateAction.MarkAsWatched('show'),
    InvalidateAction.MarkAsWatched('movie'),
    InvalidateAction.Drop('show'),
    InvalidateAction.Restore,
  ])('should refetch on %s', async (action) => {
    const invalidate = await observeInvalidation(() =>
      useQuery(MY_THREE_WEEKS)
    );

    const requests = await invalidate(action);

    expect(requests).toEqual(['GET /calendars/my/media/2026-07-06/21']);
  });
});
