import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
import { DIRECTIONS } from '$lib/utils/sort/DIRECTIONS.ts';
import { describe, expect, it } from 'vitest';
import { toListDefaultSort } from './toListDefaultSort.ts';

const MENU_KEYS = LIST_SORT.sorts.map(({ by }) => by);

// Keys the API sorts a List by that the sort menu lacks.
const OFF_MENU_KEYS = ['imdb_rating', 'rt_tomatometer', 'random'];

const KEYS_AT_EACH_DIRECTION = [...MENU_KEYS, ...OFF_MENU_KEYS].flatMap((by) =>
  DIRECTIONS.map((how) => ({ by, how }))
);

describe('toListDefaultSort', () => {
  it.each(KEYS_AT_EACH_DIRECTION)(
    "should read a List sorted by $by $how as that key at the List's direction",
    ({ by, how }) => {
      expect(toListDefaultSort({ sortBy: by, sortHow: how }))
        .toEqual({ by, how });
    },
  );

  it.each(['', 'rank/desc', 'rank?how=desc'])(
    'should read a List sorted by %o as Rank ascending',
    (sortBy) => {
      expect(toListDefaultSort({ sortBy, sortHow: 'desc' }))
        .toEqual({ by: 'rank', how: 'asc' });
    },
  );
});
