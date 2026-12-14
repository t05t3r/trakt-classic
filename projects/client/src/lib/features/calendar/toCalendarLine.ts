import { toCalendarCard } from '$lib/features/calendar/toCalendarCard.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';

export function toCalendarLine(item: CalendarEntry) {
  return { item, card: toCalendarCard(item) };
}
