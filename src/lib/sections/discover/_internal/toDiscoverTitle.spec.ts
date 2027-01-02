import { describe, expect, it } from 'vitest';
import { toDiscoverTitle } from './toDiscoverTitle.ts';

describe('util: toDiscoverTitle', () => {
  it.each<{ view: Parameters<typeof toDiscoverTitle>[0]; title: string }>([
    { view: { type: 'show', kind: 'trending' }, title: 'Trending shows' },
    { view: { type: 'movie', kind: 'trending' }, title: 'Trending movies' },
    { view: { type: 'show', kind: 'popular' }, title: 'Popular shows' },
    { view: { type: 'movie', kind: 'popular' }, title: 'Popular movies' },
    { view: { type: 'show', kind: 'anticipated' }, title: 'Anticipated shows' },
    {
      view: { type: 'movie', kind: 'anticipated' },
      title: 'Anticipated movies',
    },
    {
      view: { type: 'show', kind: 'recommendations' },
      title: 'Recommended shows',
    },
    {
      view: { type: 'movie', kind: 'recommendations' },
      title: 'Recommended movies',
    },
    {
      view: { type: 'movie', kind: 'boxoffice' },
      title: 'Weekend Box Office',
    },
  ])('should title the $view.kind $view.type list "$title"', ({ view, title }) => {
    expect(toDiscoverTitle(view)).toBe(title);
  });

  it.each([
    [
      'daily',
      [
        'Most watched shows for the last day',
        'Most watched movies for the last day',
        'Most favorited shows for the last day',
        'Most favorited movies for the last day',
      ],
    ],
    [
      'weekly',
      [
        'Most watched shows for the last 7 days',
        'Most watched movies for the last 7 days',
        'Most favorited shows for the last 7 days',
        'Most favorited movies for the last 7 days',
      ],
    ],
    [
      'monthly',
      [
        'Most watched shows for the last 30 days',
        'Most watched movies for the last 30 days',
        'Most favorited shows for the last 30 days',
        'Most favorited movies for the last 30 days',
      ],
    ],
    [
      'all',
      [
        'Most watched shows for all time',
        'Most watched movies for all time',
        'Most favorited shows for all time',
        'Most favorited movies for all time',
      ],
    ],
  ] as const)(
    'should title the watched and favorited lists of each type with the %s period',
    (period, titles) => {
      expect([
        toDiscoverTitle({ type: 'show', kind: 'watched', period }),
        toDiscoverTitle({ type: 'movie', kind: 'watched', period }),
        toDiscoverTitle({ type: 'show', kind: 'favorited', period }),
        toDiscoverTitle({ type: 'movie', kind: 'favorited', period }),
      ]).toEqual(titles);
    },
  );
});
