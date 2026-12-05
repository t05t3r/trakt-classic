import type { CalendarTab } from '$lib/requests/models/CalendarTab.ts';
import { CALENDAR_URLS } from '$mocks/data/calendars/CALENDAR_URLS.ts';
import { server } from '$mocks/server.ts';
import type { HotReleaseResponse } from '@trakt/api';
import { http, HttpResponse } from 'msw';

type CalendarAnswer = ReadonlyArray<HotReleaseResponse> | (() => Response);

export function serveCalendarRows(
  answer: CalendarAnswer,
  tab: CalendarTab = 'shows-movies',
): void {
  const resolver = typeof answer === 'function'
    ? answer
    : () => HttpResponse.json(answer);

  server.use(http.get(CALENDAR_URLS[tab], resolver));
}
