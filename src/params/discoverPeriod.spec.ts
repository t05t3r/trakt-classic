import { describe, expect, it } from 'vitest';
import { match } from './discoverPeriod.ts';

describe('param: discoverPeriod', () => {
  it.each(['daily', 'weekly', 'monthly', 'all'])(
    'should accept the period %s',
    (param) => {
      expect(match(param)).toBe(true);
    },
  );

  it.each(['yearly', 'bogus', '', 'Weekly'])("should reject '%s'", (param) => {
    expect(match(param)).toBe(false);
  });
});
