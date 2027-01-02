import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { describe, expect, it } from 'vitest';
import { toShownDroppedAt } from './toShownDroppedAt.ts';

describe('toShownDroppedAt', () => {
  it('should show the date a show was dropped', () => {
    expect(toShownDroppedAt('show', DROPPED_AT)).toEqual(DROPPED_AT);
  });

  it.each(['movie', 'season', 'episode'] as const)(
    'should show no date for a %s',
    (type) => {
      expect(toShownDroppedAt(type, DROPPED_AT)).toBeUndefined();
    },
  );

  it('should show no date for a show dropped at no known date', () => {
    expect(toShownDroppedAt('show', MAX_DATE)).toBeUndefined();
  });

  it('should show no date for a show never dropped', () => {
    expect(toShownDroppedAt('show', undefined)).toBeUndefined();
  });
});
