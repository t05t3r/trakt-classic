import type { PageMeta } from '$lib/requests/models/Paginatable.ts';
import { describe, expect, it } from 'vitest';
import { toDiscoverDescription } from './toDiscoverDescription.ts';

const COUNTED: PageMeta = {
  type: 'paginated',
  current: 1,
  total: 137,
  itemCount: 5205,
  trendingUserCount: 421081,
};

const TRENDING_DESCRIPTION = 'What everyone is watching right now.';

describe('util: toDiscoverDescription', () => {
  it.each(
    [
      ['show', '<b>421,081</b> watchers of <b>5,205</b> shows!'],
      ['movie', '<b>421,081</b> watchers of <b>5,205</b> movies!'],
    ] as const,
  )(
    "should count a trending %s list's watchers and titles, grouped, in bold",
    (type, line) => {
      expect(
        toDiscoverDescription({
          view: { type, kind: 'trending' },
          meta: COUNTED,
        }),
      ).toBe(line);
    },
  );

  it.each<{ missing: string; meta?: PageMeta }>([
    { missing: 'the page meta', meta: undefined },
    { missing: 'pagination', meta: { type: 'infinite', current: 1 } },
    {
      missing: 'the watcher count',
      meta: { ...COUNTED, trendingUserCount: undefined },
    },
    {
      missing: 'the title count',
      meta: { ...COUNTED, itemCount: undefined },
    },
  ])(
    'should describe a trending list in a sentence when it has no $missing',
    ({ meta }) => {
      expect(
        toDiscoverDescription({
          view: { type: 'show', kind: 'trending' },
          meta,
        }),
      ).toBe(TRENDING_DESCRIPTION);
    },
  );

  it.each(
    [
      ['show', 'The most popular shows for <b>all time</b>.'],
      ['movie', 'The most popular movies for <b>all time</b>.'],
    ] as const,
  )('should describe a popular %s list, its period in bold', (type, line) => {
    expect(
      toDiscoverDescription({ view: { type, kind: 'popular' }, meta: COUNTED }),
    ).toBe(line);
  });

  it.each(
    [
      [
        'show',
        'The most anticipated shows based on the number of lists a show appears on.',
      ],
      [
        'movie',
        'The most anticipated movies based on the number of lists a movie appears on.',
      ],
    ] as const,
  )('should describe an anticipated %s list', (type, line) => {
    expect(toDiscoverDescription({ view: { type, kind: 'anticipated' } }))
      .toBe(line);
  });

  it.each(
    [
      [
        'show',
        'daily',
        'The most watched shows for <b>the last day</b>. Sorted by number of unique watchers.',
      ],
      [
        'movie',
        'weekly',
        'The most watched movies for <b>the last 7 days</b>. Sorted by number of unique watchers.',
      ],
      [
        'show',
        'monthly',
        'The most watched shows for <b>the last 30 days</b>. Sorted by number of unique watchers.',
      ],
      [
        'movie',
        'all',
        'The most watched movies for <b>all time</b>. Sorted by number of unique watchers.',
      ],
    ] as const,
  )(
    'should describe a watched %s list of the period %s, the period in bold, sorted by unique watchers',
    (type, period, line) => {
      expect(
        toDiscoverDescription({ view: { type, kind: 'watched', period } }),
      ).toBe(line);
    },
  );

  it.each(
    [
      ['movie', 'daily', 'The most favorited movies for <b>the last day</b>.'],
      [
        'show',
        'weekly',
        'The most favorited shows for <b>the last 7 days</b>.',
      ],
      [
        'movie',
        'monthly',
        'The most favorited movies for <b>the last 30 days</b>.',
      ],
      ['show', 'all', 'The most favorited shows for <b>all time</b>.'],
    ] as const,
  )(
    'should describe a favorited %s list of the period %s, the period in bold',
    (type, period, line) => {
      expect(
        toDiscoverDescription({ view: { type, kind: 'favorited', period } }),
      ).toBe(line);
    },
  );

  it.each(['show', 'movie'] as const)(
    'should describe a recommendations %s list',
    (type) => {
      expect(toDiscoverDescription({ view: { type, kind: 'recommendations' } }))
        .toBe('Recommendations from the Trakt community.');
    },
  );

  it('should describe the box office list', () => {
    expect(
      toDiscoverDescription({ view: { type: 'movie', kind: 'boxoffice' } }),
    ).toBe(
      'Top 10 grossing movies in the U.S. box office last weekend. Updated every Monday morning.',
    );
  });
});
