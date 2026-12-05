import { addDays } from '$lib/utils/date/addDays.ts';
import { formatLocalDate } from '$lib/utils/date/formatLocalDate.ts';
import { getStartOfDay } from '$lib/utils/date/getStartOfDay.ts';
import { parseDateOnly } from '$lib/utils/date/parseDateOnly.ts';
import { subtractDays } from '$lib/utils/date/subtractDays.ts';
import { WEEK_DAYS } from './_internal/WEEK_DAYS.ts';

type WeekRangeParams = {
  start: string | undefined;
  today: Date;
};

export type WeekRange = Readonly<{
  start: Date;
  end: Date;
  segment: string | undefined;
  request: { startDate: string; days: number };
  prev: string | undefined;
  next: string | undefined;
}>;

export function weekRange({ start, today }: WeekRangeParams): WeekRange {
  const todayKey = formatLocalDate(today);
  const weekStart = parseDateOnly(start) ?? getStartOfDay(today);
  // Today's week has the bare form, so its segment is left out.
  const toSegment = (date: Date) => {
    const key = formatLocalDate(date);
    return key === todayKey ? undefined : key;
  };

  return {
    start: weekStart,
    end: addDays(weekStart, WEEK_DAYS),
    segment: toSegment(weekStart),
    // A day either side, since the API reads its range in UTC.
    request: {
      startDate: formatLocalDate(subtractDays(weekStart, 1)),
      days: WEEK_DAYS + 2,
    },
    prev: toSegment(subtractDays(weekStart, WEEK_DAYS)),
    next: toSegment(addDays(weekStart, WEEK_DAYS)),
  };
}
