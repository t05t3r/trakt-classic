import { http, HttpResponse } from 'msw';

import {
  type CalendarTab,
  CalendarTabSchema,
} from '$lib/requests/models/CalendarTab.ts';
import { CALENDAR_URLS } from '$mocks/data/calendars/CALENDAR_URLS.ts';
import { CalendarMediaResponseMock } from '$mocks/data/calendars/response/CalendarMediaResponseMock.ts';
import { CalendarMoviesResponseMock } from '$mocks/data/calendars/response/CalendarMoviesResponseMock.ts';
import { CalendarShowsResponseMock } from '$mocks/data/calendars/response/CalendarShowsResponseMock.ts';
import type { HotReleaseResponse } from '@trakt/api';

const ROWS: Record<CalendarTab, ReadonlyArray<HotReleaseResponse>> = {
  'shows-movies': CalendarMediaResponseMock,
  'shows': CalendarShowsResponseMock,
  'premieres': CalendarShowsResponseMock,
  'new-shows': CalendarShowsResponseMock,
  'finales': CalendarShowsResponseMock,
  'movies': CalendarMoviesResponseMock,
  'streaming': CalendarMoviesResponseMock,
  'dvd': CalendarMoviesResponseMock,
};

export const calendars = CalendarTabSchema.options.map((tab) =>
  http.get(CALENDAR_URLS[tab], () => HttpResponse.json(ROWS[tab]))
);
