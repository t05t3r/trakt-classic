import { describe, expect, it } from 'vitest';
import { nextRowIndex } from './nextRowIndex.ts';

const COUNT = 3;
const NO_ROW = -1;

describe('util: nextRowIndex', () => {
  it.each(
    [
      ['ArrowDown', 0, 1],
      ['ArrowDown', 2, 0],
      ['ArrowUp', 2, 1],
      ['ArrowUp', 0, 2],
      ['Home', 2, 0],
      ['End', 0, 2],
    ] as const,
  )('should move %s from %i to %i', (key, index, expected) => {
    expect(nextRowIndex({ key, index, count: COUNT })).toBe(expected);
  });

  it.each(
    [
      ['ArrowDown', 0],
      ['ArrowUp', 2],
    ] as const,
  )('should enter the rows on %s at %i from no row', (key, expected) => {
    expect(nextRowIndex({ key, index: NO_ROW, count: COUNT })).toBe(expected);
  });

  it.each(['ArrowDown', 'ArrowUp', 'Home', 'End'])(
    'should not move on %s with no rows',
    (key) => {
      expect(nextRowIndex({ key, index: NO_ROW, count: 0 })).toBeUndefined();
    },
  );

  it.each(['ArrowLeft', 'ArrowRight', 'Enter', 'a'])(
    'should not move on %s',
    (key) => {
      expect(nextRowIndex({ key, index: 1, count: COUNT })).toBeUndefined();
    },
  );
});
