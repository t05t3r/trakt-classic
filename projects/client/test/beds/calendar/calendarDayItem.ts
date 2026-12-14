import type { CalendarWeekDay } from '$lib/features/calendar/models/CalendarWeekDay.ts';
import { toCalendarLine } from '$lib/features/calendar/toCalendarLine.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';

export function calendarDayItem(
  item: CalendarEntry,
  isFaded = false,
): CalendarWeekDay['items'][number] {
  return { ...toCalendarLine(item), isFaded };
}
