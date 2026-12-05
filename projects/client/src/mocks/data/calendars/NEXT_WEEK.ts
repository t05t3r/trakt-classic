import type { CalendarWeekInput } from '$lib/features/calendar/stores/useCalendarWeek.ts';
import { THIS_WEEK } from '$mocks/data/calendars/THIS_WEEK.ts';

export const NEXT_WEEK: CalendarWeekInput = {
  ...THIS_WEEK,
  start: '2024-11-13',
};
