import { fetchError } from '$test/beds/query/fetchError.ts';
import { describe, expect, it } from 'vitest';
import { hasFetchStatus } from './hasFetchStatus.ts';

describe('hasFetchStatus', () => {
  it('should hold for a fetch error of that status', () => {
    expect(hasFetchStatus(fetchError(401), 401)).toBe(true);
  });

  it('should not hold for a fetch error of another status', () => {
    expect(hasFetchStatus(fetchError(429), 401)).toBe(false);
  });

  it('should not hold for an error that is no fetch error', () => {
    expect(hasFetchStatus(new Error('offline'), 401)).toBe(false);
  });
});
