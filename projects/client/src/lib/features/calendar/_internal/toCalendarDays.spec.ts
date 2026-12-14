import { toLineKey } from '$lib/features/calendar/toLineKey.ts';
import { parseLocalDate } from '$lib/utils/date/parseLocalDate.ts';
import { calendarDayItem } from '$test/beds/calendar/calendarDayItem.ts';
import { entriesOf } from '$test/beds/calendar/entriesOf.ts';
import { episodeAt } from '$test/beds/calendar/episodeAt.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { describe, expect, it } from 'vitest';
import { toCalendarDays } from './toCalendarDays.ts';

type ToDaysParams = Partial<Parameters<typeof toCalendarDays>[0]>;

const WEEK_START = '2026-07-06';

// Read at call time, so a zone a test sets applies to the start.
function toDays(params: ToDaysParams = {}) {
  return toCalendarDays({
    rows: [],
    start: parseLocalDate(WEEK_START),
    today: parseLocalDate(WEEK_START),
    ...params,
  });
}

describe('toCalendarDays', () => {
  it('should read the seven days from the start, dropping the entries outside them', () => {
    const days = toDays({
      rows: [
        episodeAt({ id: 1, airsAt: '2026-07-05T23:00:00.000Z' }),
        episodeAt({ id: 2, airsAt: '2026-07-06T00:00:00.000Z' }),
        movieOn(3, '2026-07-12'),
        movieOn(4, '2026-07-13'),
      ].map((entry) => calendarDayItem(entry)),
    });

    expect(entriesOf(days)).toEqual([
      {
        key: '2026-07-06',
        entries: [{ entry: 'episode-2', isFaded: false }],
      },
      { key: '2026-07-07', entries: [] },
      { key: '2026-07-08', entries: [] },
      { key: '2026-07-09', entries: [] },
      { key: '2026-07-10', entries: [] },
      { key: '2026-07-11', entries: [] },
      {
        key: '2026-07-12',
        entries: [{ entry: 'movie-3', isFaded: false }],
      },
    ]);
  });

  it.each([
    {
      zone: 'Asia/Tokyo',
      inside: '2026-07-05T16:00:00.000Z',
      outside: '2026-07-05T14:00:00.000Z',
      day: '2026-07-06',
    },
    {
      zone: 'America/New_York',
      inside: '2026-07-13T03:00:00.000Z',
      outside: '2026-07-13T04:00:00.000Z',
      day: '2026-07-12',
    },
  ])(
    'should read an episode on its local day in $zone, dropping one outside the week',
    ({ zone, inside, outside, day }) => {
      setTimeZone(zone);

      const days = toDays({
        rows: [
          episodeAt({ id: 1, airsAt: inside }),
          episodeAt({ id: 2, airsAt: outside }),
        ].map((entry) => calendarDayItem(entry)),
      });

      expect(entriesOf(days).filter(({ entries }) => entries.length > 0))
        .toEqual([
          { key: day, entries: [{ entry: 'episode-1', isFaded: false }] },
        ]);
    },
  );

  it.each([
    ['today', 'UTC', '2026-07-08T12:00:00.000Z', ['2026-07-08']],
    ['today east of UTC', 'Asia/Tokyo', '2026-07-07T20:00:00.000Z', [
      '2026-07-08',
    ]],
    ['today west of UTC', 'America/New_York', '2026-07-09T02:00:00.000Z', [
      '2026-07-08',
    ]],
    [
      'no day of a week that does not hold today',
      'UTC',
      '2026-07-13T12:00:00.000Z',
      [],
    ],
  ])('should mark %s', (_, zone, today, keys) => {
    setTimeZone(zone);

    const days = toDays({ today: new Date(today) });

    expect(days.filter(({ isToday }) => isToday).map(({ key }) => key))
      .toEqual(keys);
  });

  it("should carry each row's card and fade into its day", () => {
    const days = toDays({
      rows: [
        calendarDayItem(
          episodeAt({ id: 1, airsAt: '2026-07-08T01:00:00.000Z' }),
          true,
        ),
        calendarDayItem(movieOn(2, '2026-07-09')),
      ],
    });

    expect(
      days.filter(({ items }) => items.length > 0).map(({ key, items }) => ({
        key,
        lines: items.map(({ item, card, isFaded }) => ({
          entry: toLineKey(item),
          title: card.media.title,
          isFaded,
        })),
      })),
    ).toEqual([
      {
        key: '2026-07-08',
        lines: [{ entry: 'episode-1', title: 'Freedom Day', isFaded: true }],
      },
      {
        key: '2026-07-09',
        lines: [{ entry: 'movie-2', title: 'Heretic', isFaded: false }],
      },
    ]);
  });
});
