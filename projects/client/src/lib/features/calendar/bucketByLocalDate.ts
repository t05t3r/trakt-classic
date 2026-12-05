import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import { dedupe } from '$lib/utils/array/dedupe.ts';
import {
  bucketByWindowDay,
  type WindowDay,
} from '$lib/utils/date/bucketByWindowDay.ts';
import { parseLocalDate } from '$lib/utils/date/parseLocalDate.ts';
import { toLineKey } from './toLineKey.ts';

type BucketByLocalDateParams = {
  entries: ReadonlyArray<CalendarEntry>;
  start: Date;
  days: number;
};

// A movie's release is a calendar date, read at local midnight so the zone never shifts it.
function toDay(entry: CalendarEntry): Date {
  return entry.kind === 'episode'
    ? entry.airsAt
    : parseLocalDate(entry.releasedOn);
}

const KIND_ORDER = { episode: 0, movie: 1 } as const;

function byDayOrder(a: CalendarEntry, b: CalendarEntry): number {
  if (a.kind === 'movie' && b.kind === 'movie') return a.movie.id - b.movie.id;
  if (a.kind !== 'episode' || b.kind !== 'episode') {
    return KIND_ORDER[a.kind] - KIND_ORDER[b.kind];
  }

  return a.airsAt.getTime() - b.airsAt.getTime() ||
    a.show.id - b.show.id ||
    a.episode.season - b.episode.season ||
    a.episode.number - b.episode.number;
}

export function bucketByLocalDate(
  { entries, start, days }: BucketByLocalDateParams,
): ReadonlyArray<WindowDay<CalendarEntry>> {
  const windowDays = bucketByWindowDay({
    items: entries.toSorted(byDayOrder),
    dayOf: toDay,
    start,
    days,
  });

  return windowDays.map((day) => ({
    ...day,
    items: dedupe(toLineKey, day.items),
  }));
}
