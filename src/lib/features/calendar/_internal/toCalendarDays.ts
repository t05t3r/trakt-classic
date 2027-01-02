import { bucketByLocalDate } from '#lib/features/calendar/bucketByLocalDate.ts';
import type { CalendarWeekDay } from '#lib/features/calendar/models/CalendarWeekDay.ts';
import { formatLocalDate } from '#lib/utils/date/formatLocalDate.ts';
import { WEEK_DAYS } from './WEEK_DAYS.ts';

type CalendarLine = CalendarWeekDay['items'][number];

type ToCalendarDaysParams = {
  rows: ReadonlyArray<CalendarLine>;
  start: Date;
  today: Date;
};

export function toCalendarDays({
  rows,
  start,
  today,
}: ToCalendarDaysParams): ReadonlyArray<CalendarWeekDay> {
  const todayKey = formatLocalDate(today);
  const days = bucketByLocalDate({
    entries: rows,
    entryOf: ({ item }) => item,
    start,
    days: WEEK_DAYS,
  });

  return days.map((day) => ({ ...day, isToday: day.key === todayKey }));
}
