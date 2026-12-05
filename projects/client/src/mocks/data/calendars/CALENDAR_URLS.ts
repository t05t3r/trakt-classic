import type { CalendarTab } from '$lib/requests/models/CalendarTab.ts';

const CALENDARS = 'http://localhost/calendars/:target';

export const CALENDAR_URLS: Record<CalendarTab, string> = {
  'shows-movies': `${CALENDARS}/media/:startDate/:days`,
  'shows': `${CALENDARS}/shows/:startDate/:days`,
  'premieres': `${CALENDARS}/shows/premieres/:startDate/:days`,
  'new-shows': `${CALENDARS}/shows/new/:startDate/:days`,
  'finales': `${CALENDARS}/shows/finales/:startDate/:days`,
  'movies': `${CALENDARS}/movies/:startDate/:days`,
  'streaming': `${CALENDARS}/streaming/:startDate/:days`,
  'dvd': `${CALENDARS}/dvd/:startDate/:days`,
};
