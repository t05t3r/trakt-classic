import type { CalendarEntry } from '#lib/requests/models/CalendarEntry.ts';
import { entriesOf } from '#test/beds/calendar/entriesOf.ts';
import { episodeAt } from '#test/beds/calendar/episodeAt.ts';
import { movieOn } from '#test/beds/calendar/movieOn.ts';
import { setTimeZone } from '#test/beds/date/setTimeZone.ts';
import { describe, expect, it } from 'vitest';
import { bucketByLocalDate } from './bucketByLocalDate.ts';

const AS_IS = (entry: CalendarEntry) => entry;

describe('bucketByLocalDate', () => {
  it('should keep a padded day key for every day of the range, empty days included', () => {
    const buckets = bucketByLocalDate({
      entries: [],
      entryOf: AS_IS,
      start: new Date(2026, 8, 8),
      days: 3,
    });

    expect(entriesOf(buckets)).toEqual([
      { key: '2026-09-08', entries: [] },
      { key: '2026-09-09', entries: [] },
      { key: '2026-09-10', entries: [] },
    ]);
  });

  it('should order a day by air time, then put its movies after the episodes', () => {
    const buckets = bucketByLocalDate({
      entries: [
        movieOn(1, '2026-07-10'),
        episodeAt({ id: 2, airsAt: '2026-07-10T20:00:00.000Z' }),
        episodeAt({ id: 3, airsAt: '2026-07-10T08:00:00.000Z' }),
      ],
      entryOf: AS_IS,
      start: new Date(2026, 6, 10),
      days: 1,
    });

    expect(entriesOf(buckets)).toEqual([
      { key: '2026-07-10', entries: ['episode-3', 'episode-2', 'movie-1'] },
    ]);
  });

  describe('for entries at the same time', () => {
    const AIRS_AT = '2026-07-10T04:00:00.000Z';

    function bucketOneDay(entries: ReadonlyArray<CalendarEntry>) {
      return entriesOf(
        bucketByLocalDate({
          entries,
          entryOf: AS_IS,
          start: new Date(2026, 6, 10),
          days: 1,
        }),
      );
    }

    it('should order the episodes by show trakt id', () => {
      const buckets = bucketOneDay([
        episodeAt({ id: 1, airsAt: AIRS_AT, showId: 30 }),
        episodeAt({ id: 2, airsAt: AIRS_AT, showId: 10 }),
        episodeAt({ id: 3, airsAt: AIRS_AT, showId: 20 }),
      ]);

      expect(buckets).toEqual([
        { key: '2026-07-10', entries: ['episode-2', 'episode-3', 'episode-1'] },
      ]);
    });

    it("should order one show's episodes by season, then by number", () => {
      const buckets = bucketOneDay([
        episodeAt({ id: 1, airsAt: AIRS_AT, season: 2, number: 1 }),
        episodeAt({ id: 2, airsAt: AIRS_AT, season: 1, number: 3 }),
        episodeAt({ id: 3, airsAt: AIRS_AT, season: 1, number: 2 }),
      ]);

      expect(buckets).toEqual([
        { key: '2026-07-10', entries: ['episode-3', 'episode-2', 'episode-1'] },
      ]);
    });

    it('should order the movies by movie trakt id, after the episodes', () => {
      const buckets = bucketOneDay([
        movieOn(7, '2026-07-10'),
        episodeAt({ id: 1, airsAt: AIRS_AT }),
        movieOn(5, '2026-07-10'),
        movieOn(6, '2026-07-10'),
      ]);

      expect(buckets).toEqual([
        {
          key: '2026-07-10',
          entries: ['episode-1', 'movie-5', 'movie-6', 'movie-7'],
        },
      ]);
    });
  });

  it('should drop an entry that repeats one already in its day, but not one on another day', () => {
    const buckets = bucketByLocalDate({
      entries: [
        episodeAt({ id: 1, airsAt: '2026-07-10T12:00:00.000Z' }),
        movieOn(3, '2026-07-10'),
        episodeAt({ id: 1, airsAt: '2026-07-10T12:00:00.000Z' }),
        movieOn(3, '2026-07-10'),
        movieOn(3, '2026-07-11'),
      ],
      entryOf: AS_IS,
      start: new Date(2026, 6, 10),
      days: 2,
    });

    expect(entriesOf(buckets)).toEqual([
      { key: '2026-07-10', entries: ['episode-1', 'movie-3'] },
      { key: '2026-07-11', entries: ['movie-3'] },
    ]);
  });

  it('should drop entries outside the range', () => {
    const buckets = bucketByLocalDate({
      entries: [
        episodeAt({ id: 1, airsAt: '2026-07-09T23:00:00.000Z' }),
        episodeAt({ id: 2, airsAt: '2026-07-10T12:00:00.000Z' }),
        movieOn(3, '2026-07-12'),
      ],
      entryOf: AS_IS,
      start: new Date(2026, 6, 10),
      days: 2,
    });

    expect(entriesOf(buckets)).toEqual([
      { key: '2026-07-10', entries: ['episode-2'] },
      { key: '2026-07-11', entries: [] },
    ]);
  });

  describe('across a local-day boundary', () => {
    const entries = [
      episodeAt({ id: 1, airsAt: '2026-07-10T02:00:00.000Z' }),
      episodeAt({ id: 2, airsAt: '2026-07-10T20:00:00.000Z' }),
      movieOn(3, '2026-07-10'),
    ];

    it('should bucket by the day west of UTC', () => {
      setTimeZone('America/New_York');

      const buckets = bucketByLocalDate({
        entries,
        entryOf: AS_IS,
        start: new Date(2026, 6, 9),
        days: 3,
      });

      expect(entriesOf(buckets)).toEqual([
        { key: '2026-07-09', entries: ['episode-1'] },
        { key: '2026-07-10', entries: ['episode-2', 'movie-3'] },
        { key: '2026-07-11', entries: [] },
      ]);
    });

    it('should bucket by the day east of UTC', () => {
      setTimeZone('Asia/Tokyo');

      const buckets = bucketByLocalDate({
        entries,
        entryOf: AS_IS,
        start: new Date(2026, 6, 9),
        days: 3,
      });

      expect(entriesOf(buckets)).toEqual([
        { key: '2026-07-09', entries: [] },
        { key: '2026-07-10', entries: ['episode-1', 'movie-3'] },
        { key: '2026-07-11', entries: ['episode-2'] },
      ]);
    });
  });

  it('should bucket, order and dedupe each item by the entry entryOf reads from it', () => {
    const rows = [
      { item: movieOn(1, '2026-07-10'), isFaded: true },
      {
        item: episodeAt({ id: 2, airsAt: '2026-07-10T08:00:00.000Z' }),
        isFaded: false,
      },
      { item: movieOn(1, '2026-07-10'), isFaded: false },
    ];

    const buckets = bucketByLocalDate({
      entries: rows,
      entryOf: ({ item }) => item,
      start: new Date(2026, 6, 10),
      days: 1,
    });

    expect(entriesOf(buckets)).toEqual([
      {
        key: '2026-07-10',
        entries: [
          { entry: 'episode-2', isFaded: false },
          { entry: 'movie-1', isFaded: true },
        ],
      },
    ]);
  });
});
