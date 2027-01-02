import { describe, expect, it } from 'vitest';
import { matchParam } from '#test/beds/url/matchParam.ts';
import { params } from './params.ts';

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
    expect(matchParam(params.calendarTab, param)).toBe(true);
  });

  it.each(['', 'media', 'my', 'new', 'Shows', 'shows ', 'dvd-blu-ray'])(
    "should reject '%s'",
    (param) => {
      expect(matchParam(params.calendarTab, param)).toBe(false);
    },
  );
});
