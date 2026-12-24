import { MAX_DATE } from '$lib/utils/MAX_DATE.ts';
import { describe, expect, it } from 'vitest';
import { toKnownTime } from './toKnownTime.ts';

describe('util: toKnownTime', () => {
  it('should give the time of a known date', () => {
    expect(toKnownTime(new Date('1970-01-02T00:00:00.000Z'))).toBe(86_400_000);
  });

  it('should keep the time of the epoch, which is zero', () => {
    expect(toKnownTime(new Date(0))).toBe(0);
  });

  it.each([
    { name: 'the unknown-date marker', date: MAX_DATE },
    { name: 'an Invalid Date', date: new Date('not a date') },
    { name: 'null', date: null },
    { name: 'undefined', date: undefined },
  ])('should give null for $name', ({ date }) => {
    expect(toKnownTime(date)).toBeNull();
  });
});
