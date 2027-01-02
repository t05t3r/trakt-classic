import { toLineKey } from '$lib/features/calendar/toLineKey.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';

type WeekLine = { item: CalendarEntry; isFaded: boolean };

type DayOfEntries = {
  key: string;
  items: ReadonlyArray<CalendarEntry | WeekLine>;
};

function entryOf(line: CalendarEntry | WeekLine) {
  if (!('item' in line)) return toLineKey(line);

  return { entry: toLineKey(line.item), isFaded: line.isFaded };
}

// Each day's key and its entries' line keys; a calendar week day's line carries its entry as `item`, beside whether it is faded.
export function entriesOf(days: ReadonlyArray<DayOfEntries>) {
  return days.map(({ key, items }) => ({ key, entries: items.map(entryOf) }));
}
