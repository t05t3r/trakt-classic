import type { CalendarCardData } from '#lib/features/calendar/toCalendarCard.ts';
import type { CalendarEntry } from '#lib/requests/models/CalendarEntry.ts';
import type { WindowDay } from '#lib/utils/date/bucketByWindowDay.ts';

export type CalendarWeekDay = WindowDay<{
  item: CalendarEntry;
  card: CalendarCardData;
  isFaded: boolean;
}> & { isToday: boolean };
