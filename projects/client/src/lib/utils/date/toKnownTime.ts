import { toKnownDate } from '$lib/utils/date/toKnownDate.ts';

// An unknown date maps to the far-future sentinel, which is no value to sort by.
export function toKnownTime(date: Date | Nil): number | null {
  return toKnownDate(date)?.getTime() ?? null;
}
