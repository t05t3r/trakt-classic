import type { WeekCount } from '$lib/features/calendar/stores/useCalendarWeek.ts';
import * as m from '$lib/features/i18n/messages.ts';
import type { CalendarTab } from '$lib/requests/models/CalendarTab.ts';
import { toHumanPatternDate } from '$lib/utils/formatting/date/toHumanPatternDate.ts';
import { toGroupedNumber } from '$lib/utils/formatting/number/toGroupedNumber.ts';

type CountParams = { count: string; start: string; end: string };

type CountLine = Readonly<
  Record<'one' | 'other', (params: CountParams) => string>
>;

const COUNT_LINES: Readonly<Record<CalendarTab, CountLine>> = {
  'shows-movies': {
    one: m.text_calendar_count_shows_movies_one,
    other: m.text_calendar_count_shows_movies_other,
  },
  'shows': {
    one: m.text_calendar_count_shows_one,
    other: m.text_calendar_count_shows_other,
  },
  'premieres': {
    one: m.text_calendar_count_premieres_one,
    other: m.text_calendar_count_premieres_other,
  },
  'new-shows': {
    one: m.text_calendar_count_new_shows_one,
    other: m.text_calendar_count_new_shows_other,
  },
  'finales': {
    one: m.text_calendar_count_finales_one,
    other: m.text_calendar_count_finales_other,
  },
  'movies': {
    one: m.text_calendar_count_movies_one,
    other: m.text_calendar_count_movies_other,
  },
  'streaming': {
    one: m.text_calendar_count_streaming_one,
    other: m.text_calendar_count_streaming_other,
  },
  'dvd': {
    one: m.text_calendar_count_dvd_one,
    other: m.text_calendar_count_dvd_other,
  },
};

// The line reads no eye state: the figure already counts the week as shown.
export function toCountLine(
  { figure, view, range }: Omit<WeekCount, 'states'>,
): string {
  const line = COUNT_LINES[view.tab];
  const message = figure === 1 ? line.one : line.other;

  return message({
    count: toGroupedNumber(figure),
    start: toHumanPatternDate(range.start, 'd MMMM yyyy'),
    end: toHumanPatternDate(range.end, 'd MMMM yyyy'),
  });
}
