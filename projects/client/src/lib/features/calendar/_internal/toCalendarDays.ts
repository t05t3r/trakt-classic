import type { UserHistory } from '$lib/features/auth/stores/useCurrentUserHistory.ts';
import { bucketByLocalDate } from '$lib/features/calendar/bucketByLocalDate.ts';
import type { CalendarWeekDay } from '$lib/features/calendar/models/CalendarWeekDay.ts';
import {
  type CalendarCardData,
  toCalendarCard,
} from '$lib/features/calendar/toCalendarCard.ts';
import { applyWatchedFilter } from '$lib/features/filters/applyWatchedFilter.ts';
import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { isWatchedInHistory } from '$lib/features/media-actions/isWatchedInHistory.ts';
import type { CalendarEntry } from '$lib/requests/models/CalendarEntry.ts';
import { formatLocalDate } from '$lib/utils/date/formatLocalDate.ts';
import { WEEK_DAYS } from './WEEK_DAYS.ts';

type ToCalendarDaysParams = {
  entries: ReadonlyArray<CalendarEntry>;
  start: Date;
  today: Date;
  filter: WatchedFilter | null;
  history: UserHistory | null;
};

type CardedEntry = { entry: CalendarEntry; card: CalendarCardData };

function toCardedEntry(entry: CalendarEntry): CardedEntry {
  return { entry, card: toCalendarCard(entry) };
}

export function toCalendarDays(
  { entries, start, today, filter, history }: ToCalendarDaysParams,
): ReadonlyArray<CalendarWeekDay> {
  const todayKey = formatLocalDate(today);
  // The card's target is the one its Watch writes, so the eye reads the same item.
  const isWatched = ({ card }: CardedEntry) =>
    history !== null && isWatchedInHistory({ target: card.target, history });

  return bucketByLocalDate({ entries, start, days: WEEK_DAYS }).map((day) => ({
    ...day,
    isToday: day.key === todayKey,
    items: applyWatchedFilter({
      items: day.items.map(toCardedEntry),
      filter,
      isWatched,
    }).map(({ item: { entry, card }, isFaded }) => ({
      item: entry,
      card,
      isFaded,
    })),
  }));
}
