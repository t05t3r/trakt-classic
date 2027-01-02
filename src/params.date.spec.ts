import { describe, expect, it } from 'vitest';
import { matchParam } from '#test/beds/url/matchParam.ts';
import { params } from './params.ts';

describe('param: date', () => {
  it.each(['2026-07-14', '2024-02-29', '1999-12-31'])(
    'should accept the date %s',
    (param) => {
      expect(matchParam(params.date, param)).toBe(true);
    },
  );

  it.each([
    '',
    'today',
    '2026-7-14',
    '20260714',
    '2026-07-14T00:00',
    ' 2026-07-14',
    '2026-13-01',
    '2026-02-30',
    '2025-02-29',
  ])("should reject '%s'", (param) => {
    expect(matchParam(params.date, param)).toBe(false);
  });
});
