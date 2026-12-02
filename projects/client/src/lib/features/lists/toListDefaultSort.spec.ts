import { LIST_SORT } from '$lib/features/lists/LIST_SORT.ts';
import { DIRECTIONS } from '$lib/utils/sort/DIRECTIONS.ts';
import { describe, expect, it } from 'vitest';
import { toListDefaultSort } from './toListDefaultSort.ts';

const KEYS_AT_EACH_DIRECTION = LIST_SORT.sorts.flatMap(({ by }) =>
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

  it.each(DIRECTIONS)(
    'should read a List sorted by random %s as Rank ascending',
    (how) => {
      expect(toListDefaultSort({ sortBy: 'random', sortHow: how }))
        .toEqual({ by: 'rank', how: 'asc' });
    },
  );
});
