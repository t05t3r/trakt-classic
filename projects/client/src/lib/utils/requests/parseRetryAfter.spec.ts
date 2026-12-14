import { describe, expect, it } from 'vitest';
import { parseRetryAfter } from './parseRetryAfter.ts';

describe('util: parseRetryAfter', () => {
  it.each([
    { value: '5', seconds: 5 },
    { value: '0', seconds: 0 },
    { value: ' 7 ', seconds: 7 },
  ])('should read $value as $seconds s', ({ value, seconds }) => {
    expect(parseRetryAfter(value)).toBe(seconds);
  });

  it.each([
    { name: 'no header', value: null },
    { name: 'an empty header', value: '' },
    { name: 'a blank header', value: ' ' },
    { name: 'a date', value: 'Wed, 30 Sep 2026 10:00:00 GMT' },
    { name: 'a negative number', value: '-1' },
  ])('should read $name as no wait', ({ value }) => {
    expect(parseRetryAfter(value)).toBeUndefined();
  });
});
