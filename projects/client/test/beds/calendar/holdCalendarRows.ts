import type { CalendarTab } from '$lib/requests/models/CalendarTab.ts';
import { CALENDAR_URLS } from '$mocks/data/calendars/CALENDAR_URLS.ts';
import { holdRequest } from '$test/beds/request/holdRequest.ts';

export function holdCalendarRows(
  tab: CalendarTab = 'shows-movies',
): ReturnType<typeof holdRequest> {
  return holdRequest({ method: 'get', url: CALENDAR_URLS[tab] });
}
