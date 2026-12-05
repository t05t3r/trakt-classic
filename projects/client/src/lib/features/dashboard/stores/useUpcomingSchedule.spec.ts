import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { CalendarMediaMappedMock } from '$mocks/data/calendars/mapped/CalendarMediaMappedMock.ts';
import { CalendarMediaResponseMock } from '$mocks/data/calendars/response/CalendarMediaResponseMock.ts';
import { CALENDAR_URLS } from '$mocks/data/calendars/CALENDAR_URLS.ts';
import { MovieHereticMappedMock } from '$mocks/data/summary/movies/heretic/mapped/MovieHereticMappedMock.ts';
import { MovieHereticResponseMock } from '$mocks/data/summary/movies/heretic/response/MovieHereticResponseMock.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { serveCalendarRows } from '$test/beds/calendar/serveCalendarRows.ts';
import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { kindsOf } from '$test/beds/query/kindsOf.ts';
import { nextOf } from '$test/beds/query/nextOf.ts';
import { runQuery } from '$test/beds/query/runQuery.ts';
import { captureRequests } from '$test/beds/request/captureRequests.ts';
import { notFound } from '$test/beds/request/notFound.ts';
import { recordSearches } from '$test/beds/request/recordSearches.ts';
import { renderStore } from '$test/beds/store/renderStore.ts';
import type { HotReleaseResponse } from '@trakt/api';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useUpcomingSchedule } from './useUpcomingSchedule.ts';

// Yesterday's date, the window's last day and the day after the window.
const RELEASES_AROUND_THE_WINDOW: HotReleaseResponse[] = [
  '2023-05-03',
  '2023-05-23',
  '2023-05-24',
].map((released) => ({ released, movie: MovieHereticResponseMock }));

async function requestWindow() {
  const requests = await captureRequests(readSchedule, {
    pathIncludes: '/calendars/',
  });

  return requests.map((request) => request.split('/').slice(-2).join('/'));
}

function readSchedule() {
  return runQuery({
    factory: useUpcomingSchedule,
    waitFor: (status: SectionStatus<unknown>) => status.kind !== 'loading',
  });
}

describe('store: useUpcomingSchedule', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2023-05-04T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("should read the calendar over 21 days from yesterday's date", async () => {
    expect(await requestWindow()).toEqual(['2023-05-03/21']);
  });

  it("should start from yesterday's local date east of UTC", async () => {
    setTimeZone('Asia/Tokyo');
    vi.setSystemTime(new Date('2023-05-04T20:00:00.000Z'));

    expect(await requestWindow()).toEqual(['2023-05-04/21']);
  });

  it('should ask for the day-grouped rows', async () => {
    const searches = recordSearches(
      CALENDAR_URLS['shows-movies'],
      CalendarMediaResponseMock,
    );

    await readSchedule();

    expect(searches.map((search) => search.get('group'))).toEqual(['day']);
  });

  it('should read the dates with entries from today', async () => {
    const status = await readSchedule();

    expect(status).toEqual({
      kind: 'ready',
      data: [
        {
          key: '2023-05-05',
          date: new Date('2023-05-05T00:00:00.000Z'),
          items: [CalendarMediaMappedMock.at(0)],
        },
      ],
    });
  });

  it("should read no date before today or past the window's last day", async () => {
    serveCalendarRows([
      ...CalendarMediaResponseMock,
      ...RELEASES_AROUND_THE_WINDOW,
    ]);

    const status = await readSchedule();

    expect(status).toEqual({
      kind: 'ready',
      data: [
        {
          key: '2023-05-05',
          date: new Date('2023-05-05T00:00:00.000Z'),
          items: [CalendarMediaMappedMock.at(0)],
        },
        {
          key: '2023-05-23',
          date: new Date('2023-05-23T00:00:00.000Z'),
          items: [movieOn(MovieHereticMappedMock.id, '2023-05-23')],
        },
      ],
    });
  });

  it('should read empty when no date holds an entry', async () => {
    serveCalendarRows([]);

    const status = await readSchedule();

    expect(status).toEqual({ kind: 'empty' });
  });

  it('should read error when the calendar fails, then ready once a retry lands', async () => {
    serveCalendarRows(notFound);
    const { status } = await renderStore(() => ({
      status: useUpcomingSchedule(),
    }));
    const kinds = kindsOf(status);
    const failed = await nextOf(status, 'error');

    serveCalendarRows(CalendarMediaResponseMock);
    failed.retry();
    await nextOf(status, 'ready');

    expect(kinds).toEqual(['loading', 'error', 'loading', 'ready']);
  });
});
