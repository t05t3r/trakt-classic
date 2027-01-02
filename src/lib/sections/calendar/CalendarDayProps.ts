import type { CalendarWeekDay } from '$lib/features/calendar/models/CalendarWeekDay.ts';

export type CalendarDayProps = {
  day: CalendarWeekDay;
  isPending?: boolean;
};
