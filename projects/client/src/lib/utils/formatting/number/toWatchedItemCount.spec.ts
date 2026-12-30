import { describe, expect, it } from 'vitest';
import { toWatchedItemCount } from './toWatchedItemCount.ts';

describe('util: toWatchedItemCount', () => {
  it.each([
    { watched: 7, total: 192, expected: '7 / 192 items' },
    { watched: 1100, total: 1234, expected: '1,100 / 1,234 items' },
  ])(
    'should read $watched of $total as $expected',
    ({ watched, total, expected }) => {
      expect(toWatchedItemCount({ watched, total })).toBe(expected);
    },
  );
});
