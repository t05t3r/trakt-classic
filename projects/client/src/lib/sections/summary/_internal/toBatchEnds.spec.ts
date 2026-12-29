import { describe, expect, it } from 'vitest';
import { toBatchEnds } from './toBatchEnds.ts';

describe('util: toBatchEnds', () => {
  it.each([
    { columns: 7, ends: [63, 126, 178] },
    { columns: 6, ends: [66, 132, 178] },
    { columns: 4, ends: [64, 128, 178] },
    { columns: 3, ends: [63, 126, 178] },
  ])(
    'should end each batch of 178 people with a row of $columns, the last where they end',
    ({ columns, ends }) => {
      expect(toBatchEnds({ count: 178, columns })).toEqual(ends);
    },
  );

  it.each([
    { count: 0, ends: [] },
    { count: 62, ends: [62] },
    { count: 63, ends: [63] },
    { count: 126, ends: [63, 126] },
  ])('should end $count people at $ends', ({ count, ends }) => {
    expect(toBatchEnds({ count, columns: 7 })).toEqual(ends);
  });
});
