import { describe, expect, it } from 'vitest';
import { matchParam } from '#test/beds/url/matchParam.ts';
import { params } from './params.ts';

describe('param: discoverPeriod', () => {
  it.each(['daily', 'weekly', 'monthly', 'all'])(
    'should accept the period %s',
    (param) => {
      expect(matchParam(params.discoverPeriod, param)).toBe(true);
    },
  );

  it.each(['yearly', 'bogus', '', 'Weekly'])("should reject '%s'", (param) => {
    expect(matchParam(params.discoverPeriod, param)).toBe(false);
  });
});
