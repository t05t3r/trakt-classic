import type { CalendarWeekDay } from '$lib/features/calendar/models/CalendarWeekDay.ts';
import { toLineKey } from '$lib/features/calendar/toLineKey.ts';
import { parseLocalDate } from '$lib/utils/date/parseLocalDate.ts';
import { HERETIC } from '$mocks/data/media-actions/HERETIC.ts';
import { SILO_EPISODE_ACTIONS_TARGET } from '$mocks/data/media-actions/SILO_EPISODE_ACTIONS_TARGET.ts';
import { USER_HISTORY } from '$mocks/data/users/USER_HISTORY.ts';
import { entriesOf } from '$test/beds/calendar/entriesOf.ts';
import { episodeAt } from '$test/beds/calendar/episodeAt.ts';
import { movieOn } from '$test/beds/calendar/movieOn.ts';
import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { describe, expect, it } from 'vitest';
import { toCalendarDays } from './toCalendarDays.ts';

type ToDaysParams = Partial<Parameters<typeof toCalendarDays>[0]>;

const WEEK_START = '2026-07-06';

const WATCHED_EPISODE = SILO_EPISODE_ACTIONS_TARGET.id;

// Tuesday holds only a watched episode; Thursday a watched and an unwatched movie.
const WATCHED_ENTRIES = [
  episodeAt({ id: WATCHED_EPISODE, airsAt: '2026-07-07T12:00:00.000Z' }),
  movieOn(HERETIC.id, '2026-07-09'),
  movieOn(4, '2026-07-09'),
];

// Read at call time, so a zone a test sets applies to the start.
function toDays(params: ToDaysParams = {}) {
  return toCalendarDays({
    entries: [],
    start: parseLocalDate(WEEK_START),
    today: parseLocalDate(WEEK_START),
    filter: null,
    history: null,
    ...params,
  });
}

function itemsOf(days: ReadonlyArray<CalendarWeekDay>) {
  return days
    .filter(({ items }) => items.length > 0)
    .map(({ key, items }) => ({
      key,
      items: items.map(({ item, isFaded }) => ({
        entry: toLineKey(item),
        isFaded,
      })),
    }));
}

describe('toCalendarDays', () => {
  it('should read the seven days from the start, dropping the entries outside them', () => {
    const days = toDays({
      entries: [
        episodeAt({ id: 1, airsAt: '2026-07-05T23:00:00.000Z' }),
        episodeAt({ id: 2, airsAt: '2026-07-06T00:00:00.000Z' }),
        movieOn(3, '2026-07-12'),
        movieOn(4, '2026-07-13'),
      ],
    });

    expect(entriesOf(days)).toEqual([
      { key: '2026-07-06', entries: ['episode-2'] },
      { key: '2026-07-07', entries: [] },
      { key: '2026-07-08', entries: [] },
      { key: '2026-07-09', entries: [] },
      { key: '2026-07-10', entries: [] },
      { key: '2026-07-11', entries: [] },
      { key: '2026-07-12', entries: ['movie-3'] },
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
        entries: [
          episodeAt({ id: 1, airsAt: inside }),
          episodeAt({ id: 2, airsAt: outside }),
        ],
      });

      expect(entriesOf(days).filter(({ entries }) => entries.length > 0))
        .toEqual([{ key: day, entries: ['episode-1'] }]);
    },
  );

  it("should carry each entry's card, under the eye too", () => {
    const days = toDays({
      entries: [
        episodeAt({ id: 1, airsAt: '2026-07-08T01:00:00.000Z' }),
        movieOn(2, '2026-07-08'),
      ],
      filter: 'fade',
      history: USER_HISTORY,
    });

    expect(
      days.flatMap(({ items }) =>
        items.map(({ item, card }) => ({
          entry: toLineKey(item),
          title: card.media.title,
          href: card.href,
        }))
      ),
    ).toEqual([
      {
        entry: 'episode-1',
        title: 'Freedom Day',
        href: '/shows/silo/seasons/1/episodes/1',
      },
      { entry: 'movie-2', title: 'Heretic', href: '/movies/heretic-2024' },
    ]);
  });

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

  it('should fade the watched entries under fade', () => {
    const days = toDays({
      entries: WATCHED_ENTRIES,
      filter: 'fade',
      history: USER_HISTORY,
    });

    expect(itemsOf(days)).toEqual([
      {
        key: '2026-07-07',
        items: [{ entry: `episode-${WATCHED_EPISODE}`, isFaded: true }],
      },
      {
        key: '2026-07-09',
        items: [
          { entry: 'movie-4', isFaded: false },
          { entry: `movie-${HERETIC.id}`, isFaded: true },
        ],
      },
    ]);
  });

  it('should hide the watched entries under hide, keeping the day it empties', () => {
    const days = toDays({
      entries: WATCHED_ENTRIES,
      filter: 'hide',
      history: USER_HISTORY,
    });

    expect(entriesOf(days).at(1)).toEqual({ key: '2026-07-07', entries: [] });
    expect(itemsOf(days)).toEqual([
      { key: '2026-07-09', items: [{ entry: 'movie-4', isFaded: false }] },
    ]);
  });

  it.each(['fade', 'hide'] as const)(
    'should count nothing as watched under %s while the history is null',
    (filter) => {
      const days = toDays({ entries: WATCHED_ENTRIES, filter, history: null });

      expect(itemsOf(days)).toEqual([
        {
          key: '2026-07-07',
          items: [{ entry: `episode-${WATCHED_EPISODE}`, isFaded: false }],
        },
        {
          key: '2026-07-09',
          items: [
            { entry: 'movie-4', isFaded: false },
            { entry: `movie-${HERETIC.id}`, isFaded: false },
          ],
        },
      ]);
    },
  );

  it.each([
    ['a movie by its own id', movieOn(WATCHED_EPISODE, '2026-07-07')],
    [
      'an episode by its own id',
      episodeAt({ id: HERETIC.id, airsAt: '2026-07-07T12:00:00.000Z' }),
    ],
    [
      "an episode by its show's id",
      episodeAt({
        id: WATCHED_EPISODE,
        airsAt: '2026-07-07T12:00:00.000Z',
        showId: HERETIC.id,
      }),
    ],
  ])('should check %s against the history', (_, entry) => {
    const days = toDays({
      entries: [entry],
      filter: 'fade',
      history: USER_HISTORY,
    });

    expect(itemsOf(days).flatMap(({ items }) => items)).toEqual([
      { entry: toLineKey(entry), isFaded: false },
    ]);
  });
});
