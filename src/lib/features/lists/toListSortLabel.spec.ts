import { describe, expect, it } from 'vitest';
import { toListSortLabel } from './toListSortLabel.ts';

describe('toListSortLabel', () => {
  it.each([
    ['rank', 'Rank'],
    ['added', 'Added Date'],
    ['title', 'Title'],
    ['released', 'Release Date'],
    ['runtime', 'Runtime'],
    ['popularity', 'Popularity'],
    ['percentage', 'Rating'],
    ['votes', 'Votes'],
    ['my_rating', 'My Rating'],
  ])('should label %s as %s', (by, label) => {
    expect(toListSortLabel(by)).toBe(label);
  });

  it.each(['random', 'imdb_rating', 'for_you'])(
    'should label %s, a key the sort menu lacks, as List order',
    (by) => {
      expect(toListSortLabel(by)).toBe('List order');
    },
  );
});
