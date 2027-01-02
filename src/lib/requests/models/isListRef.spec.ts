import { describe, expect, it } from 'vitest';
import { isListRef } from './isListRef.ts';

describe('isListRef', () => {
  it.each([
    { kind: 'personal', user: 'harry_du_bois', slug: '5678' } as const,
    { kind: 'official', id: 2345 } as const,
  ])('should take a $kind List for a ListRef', (list) => {
    expect(isListRef(list)).toBe(true);
  });

  it.each(['watchlist', 'favorites'])(
    'should not take %s for a ListRef',
    (list) => {
      expect(isListRef(list)).toBe(false);
    },
  );
});
