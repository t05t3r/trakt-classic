import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { SectionStatus } from '$lib/components/feedback/SectionStatus.ts';
import { useUser } from '$lib/features/auth/stores/useUser.ts';
import type { CalendarWeekDay } from '$lib/features/calendar/models/CalendarWeekDay.ts';
import { toCalendarLine } from '$lib/features/calendar/toCalendarLine.ts';
import { type WeekRange, weekRange } from '$lib/features/calendar/weekRange.ts';
import type { WatchedFilter } from '$lib/features/filters/stores/useWatchedFilter.ts';
import { toWatchedCards } from '$lib/features/filters/toWatchedCards.ts';
import { toKnownFigure } from '$lib/features/query/toKnownFigure.ts';
import { toSectionStatus } from '$lib/features/query/toSectionStatus.ts';
import { useTaggedQuery } from '$lib/features/query/useTaggedQuery.ts';
import type { CalendarView } from '$lib/requests/models/CalendarTab.ts';
import { calendarQuery } from '$lib/requests/queries/calendars/calendarQuery.ts';
import { sum } from '$lib/utils/number/sum.ts';
import { isShallowEqual } from '$lib/utils/object/isShallowEqual.ts';
import { multicast } from '$lib/utils/store/multicast.ts';
import {
  combineLatest,
  distinctUntilChanged,
  map,
  type Observable,
  scan,
} from 'rxjs';
import { toCalendarDays } from '../_internal/toCalendarDays.ts';

export type CalendarWeekInput = CalendarView & { start: string | undefined };

type UseCalendarWeekParams = {
  week: Observable<CalendarWeekInput>;
  watched: Observable<WatchedFilter | null>;
};

type Week = Readonly<{ view: CalendarView; today: Date; range: WeekRange }>;

// The week as shown: the filter changes what it counts, not what it requests.
type ShownWeek = Week & Readonly<{ filter: WatchedFilter | null }>;

export type WeekCount = Readonly<{
  figure: number;
  view: CalendarView;
  range: WeekRange;
  filter: WatchedFilter | null;
}>;

type WeekReading = Readonly<{
  status: SectionStatus<ReadonlyArray<CalendarWeekDay>>;
  days: ReadonlyArray<CalendarWeekDay>;
  count: WeekCount | null | undefined;
  isCountOfShownWeek: boolean;
}>;

type WeekDraft = Omit<WeekReading, 'isCountOfShownWeek'> & { week: ShownWeek };

export type CalendarWeek = Readonly<{
  range: Observable<WeekRange>;
  reading: Observable<WeekReading>;
}>;

function countShown(days: ReadonlyArray<CalendarWeekDay>): number {
  return sum(days.map(({ items }) => items.length));
}

function datedDays({ range, today }: Week): ReadonlyArray<CalendarWeekDay> {
  return toCalendarDays({ rows: [], start: range.start, today });
}

function toWeekCount(
  { view, range, filter }: ShownWeek,
  figure: number | null | undefined,
): WeekCount | null | undefined {
  return figure == null ? figure : { figure, view, range, filter };
}

// A count stays until the next one is known, so a new week's load keeps the last.
function keepLastCount(last: WeekDraft, next: WeekDraft): WeekDraft {
  return next.count === undefined ? { ...next, count: last.count } : next;
}

type WeekKey = Pick<Week, 'view' | 'range'>;

function isSameWeek(left: WeekKey, right: WeekKey): boolean {
  return isShallowEqual(left.view, right.view) &&
    left.range.start.getTime() === right.range.start.getTime();
}

function toWeekDraft(
  week: ShownWeek,
  status: WeekReading['status'],
): WeekDraft {
  return {
    week,
    status,
    days: status.kind === 'ready' ? status.data : datedDays(week),
    count: toWeekCount(week, toKnownFigure(status, countShown)),
  };
}

// Weeks compare by value; a count kept under another watched filter is another week's.
function toWeekReading({ week, ...draft }: WeekDraft): WeekReading {
  return {
    ...draft,
    isCountOfShownWeek: draft.count != null &&
      isSameWeek(draft.count, week) && draft.count.filter === week.filter,
  };
}

export function useCalendarWeek(
  { week, watched }: UseCalendarWeekParams,
): CalendarWeek {
  const weeks = week.pipe(
    distinctUntilChanged(isShallowEqual),
    map(({ start, ...view }) => {
      // The clock is read per week input, so a week move after midnight reads the new today.
      const today = new Date();
      return { view, today, range: weekRange({ start, today }) };
    }),
    multicast(),
  );
  // Each result keeps the week it answers, so a cached week never reads on the days of the week it left.
  const tagged = useTaggedQuery(
    weeks,
    ({ view, range }) =>
      calendarQuery({ ...view, ...range.request, group: false }),
  );
  const range = weeks.pipe(map(({ range }) => range));
  const { historyStatus } = useUser();

  // The week joins first, so a pending result of the week left reads loading on the new week's days.
  const reading = combineLatest([weeks, tagged, historyStatus, watched]).pipe(
    map(([latest, { read, result }, $historyStatus, filter]): WeekDraft => {
      const shown = { ...latest, filter };
      if (!isSameWeek(read, latest)) return toWeekDraft(shown, LOADING_STATUS);

      const rows = toWatchedCards({
        status: toSectionStatus({
          result,
          select: (entries) => entries.map(toCalendarLine),
        }),
        filter,
        historyStatus: $historyStatus,
      });
      if (rows.kind !== 'ready') return toWeekDraft(shown, rows);

      // The same week reached another way keeps its cached result, so the latest week gives today.
      const days = toCalendarDays({
        rows: rows.data,
        start: latest.range.start,
        today: latest.today,
      });

      return toWeekDraft(shown, { kind: 'ready', data: days });
    }),
    scan(keepLastCount),
    map(toWeekReading),
  );

  return { range, reading };
}
