import type { CalendarWeekInput } from '$lib/features/calendar/stores/useCalendarWeek.ts';
import { MY_SHOWS_AND_MOVIES } from '$mocks/data/calendars/MY_SHOWS_AND_MOVIES.ts';

export const THIS_WEEK: CalendarWeekInput = {
  ...MY_SHOWS_AND_MOVIES,
  start: undefined,
};
