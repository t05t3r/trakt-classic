import { toLineKey } from '$lib/features/calendar/toLineKey.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';

type DayOfEntries = {
  key: string;
  items: ReadonlyArray<CalendarEntry | { item: CalendarEntry }>;
};

// Each day's key and its entries' line keys; a calendar week day carries each entry as `item`.
export function entriesOf(days: ReadonlyArray<DayOfEntries>) {
  return days.map(({ key, items }) => ({
    key,
    entries: items.map((line) => toLineKey('item' in line ? line.item : line)),
  }));
}
