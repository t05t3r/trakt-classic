import { CalendarMoviesResponseMock } from '$mocks/data/calendars/response/CalendarMoviesResponseMock.ts';
import { CalendarShowsResponseMock } from '$mocks/data/calendars/response/CalendarShowsResponseMock.ts';
import type { HotReleaseResponse } from '@trakt/api';

export const CalendarMediaResponseMock: HotReleaseResponse[] = [
  ...CalendarShowsResponseMock,
  ...CalendarMoviesResponseMock,
];
