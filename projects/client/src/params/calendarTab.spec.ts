import { describe, expect, it } from 'vitest';
import { match } from './calendarTab.ts';

describe('param: calendarTab', () => {
  it.each([
    'shows-movies',
    'shows',
    'premieres',
    'new-shows',
    'finales',
    'movies',
    'streaming',
    'dvd',
  ])('should accept the tab %s', (param) => {
    expect(match(param)).toBe(true);
  });

  it.each(['', 'media', 'my', 'new', 'Shows', 'shows ', 'dvd-blu-ray'])(
    "should reject '%s'",
    (param) => {
      expect(match(param)).toBe(false);
    },
  );
});
