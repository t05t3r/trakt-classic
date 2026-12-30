import { describe, expect, it } from 'vitest';
import { CREDIT_SORT } from './CREDIT_SORT.ts';

describe('CREDIT_SORT', () => {
  it('should open on the newest release, and start each sort at its first direction', () => {
    expect(CREDIT_SORT.sorts.map(({ by, how }) => `${by},${how}`)).toEqual([
      'released,desc',
      'title,asc',
      'runtime,desc',
      'episodes,desc',
      'percentage,desc',
      'votes,desc',
    ]);
  });
});
