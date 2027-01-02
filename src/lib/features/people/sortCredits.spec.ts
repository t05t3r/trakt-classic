import { MAX_DATE } from '#lib/utils/MAX_DATE.ts';
import { creditOf } from '#test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import type { CreditSortBy } from './CREDIT_SORT.ts';
import { sortCredits } from './sortCredits.ts';

const TBA = creditOf({
  title: 'Undated',
  year: null,
  airDate: MAX_DATE,
  runtime: NaN,
  rating: 0,
  votes: 0,
});
const DECEMBER = creditOf({
  title: 'The Late One',
  year: 2024,
  airDate: new Date(2024, 11, 1),
  runtime: 90,
  rating: 0.7,
  votes: 10,
  episodeCount: 3,
});
const MARCH = creditOf({
  title: 'Early One',
  year: 2024,
  airDate: new Date(2024, 2, 1),
  runtime: 120,
  rating: 0.8,
  votes: 30,
  episodeCount: 12,
});
const OLD = creditOf({
  title: 'Old One',
  year: 1994,
  airDate: new Date(1994, 5, 1),
  runtime: 90,
  rating: 0.7,
  votes: 10,
});
const OLDEST = creditOf({
  title: 'an Older One',
  year: 1940,
  airDate: new Date(1940, 5, 1),
  runtime: 0,
  rating: null,
  votes: 0,
});

const titlesOf = (by: CreditSortBy, how: 'asc' | 'desc') =>
  sortCredits({
    credits: [MARCH, OLDEST, TBA, OLD, DECEMBER],
    sort: { by, how },
  }).map(({ media }) => media.title);

describe('sortCredits', () => {
  it('should put the newest first by release, dates in order inside a year, with TBA on top', () => {
    expect(titlesOf('released', 'desc')).toEqual([
      'Undated',
      'The Late One',
      'Early One',
      'Old One',
      'an Older One',
    ]);
  });

  it('should put the oldest first and TBA last once release is reversed', () => {
    expect(titlesOf('released', 'asc')).toEqual([
      'an Older One',
      'Old One',
      'Early One',
      'The Late One',
      'Undated',
    ]);
  });

  it('should sort a title as shown, its article included', () => {
    expect(titlesOf('title', 'asc')).toEqual([
      'an Older One',
      'Early One',
      'Old One',
      'The Late One',
      'Undated',
    ]);
  });

  it('should put the oldest first of equal titles under Title, A to Z', () => {
    const years = sortCredits({
      credits: [2024, 1994, 2010].map((year) =>
        creditOf({ title: 'The Same', year, airDate: new Date(year, 5, 1) })
      ),
      sort: { by: 'title', how: 'asc' },
    }).map(({ media }) => media.year);

    expect(years).toEqual([1994, 2010, 2024]);
  });

  // Equal values and missing ones follow the release order of the direction.
  it.each(
    [
      {
        by: 'runtime',
        how: 'desc',
        expected: [
          'Early One',
          'The Late One',
          'Old One',
          'Undated',
          'an Older One',
        ],
      },
      {
        by: 'runtime',
        how: 'asc',
        expected: [
          'Old One',
          'The Late One',
          'Early One',
          'an Older One',
          'Undated',
        ],
      },
      {
        by: 'percentage',
        how: 'desc',
        expected: [
          'Early One',
          'The Late One',
          'Old One',
          'Undated',
          'an Older One',
        ],
      },
      {
        by: 'percentage',
        how: 'asc',
        expected: [
          'Old One',
          'The Late One',
          'Early One',
          'an Older One',
          'Undated',
        ],
      },
      {
        by: 'episodes',
        how: 'desc',
        expected: [
          'Early One',
          'The Late One',
          'Undated',
          'Old One',
          'an Older One',
        ],
      },
      {
        by: 'episodes',
        how: 'asc',
        expected: [
          'The Late One',
          'Early One',
          'an Older One',
          'Old One',
          'Undated',
        ],
      },
    ] as const,
  )(
    'should put the credits with no value last by $by, $how',
    ({ by, how, expected }) => {
      expect(titlesOf(by, how)).toEqual(expected);
    },
  );

  it('should sort 0 votes as 0, first once reversed', () => {
    expect(titlesOf('votes', 'desc')).toEqual([
      'Early One',
      'The Late One',
      'Old One',
      'Undated',
      'an Older One',
    ]);
    expect(titlesOf('votes', 'asc')).toEqual([
      'an Older One',
      'Undated',
      'Old One',
      'The Late One',
      'Early One',
    ]);
  });

  it("should sort a show by one episode's runtime, not by its total", () => {
    const show = creditOf({ type: 'show', title: 'A Show', runtime: 22 });
    const movie = creditOf({ title: 'A Movie', runtime: 90 });
    const withTotal = { ...show, media: { ...show.media, totalRuntime: 2920 } };

    expect(
      sortCredits({
        credits: [withTotal, movie],
        sort: { by: 'runtime', how: 'desc' },
      }).map(({ media }) => media.title),
    ).toEqual(['A Movie', 'A Show']);
  });
});
