import { HUGH_GRANT } from '$mocks/data/search/HUGH_GRANT.ts';
import { HUGH_GRANT_RESPONSE } from '$mocks/data/search/HUGH_GRANT_RESPONSE.ts';
import { describe, expect, it } from 'vitest';
import { mapToPersonSummary } from './mapToPersonSummary.ts';

describe('mapToPersonSummary', () => {
  it('should map a birthday and a death date to those local days', () => {
    expect(mapToPersonSummary({ ...HUGH_GRANT_RESPONSE, death: '2050-01-22' }))
      .toEqual({
        ...HUGH_GRANT,
        deathDate: new Date(2050, 0, 22),
      });
  });

  it.each(['1960-00-00', '1960', 'unknown'])(
    'should read the malformed date %s as none',
    (date) => {
      expect(
        mapToPersonSummary({
          ...HUGH_GRANT_RESPONSE,
          birthday: date,
          death: date,
        }),
      ).toEqual({ ...HUGH_GRANT, birthday: null, deathDate: null });
    },
  );
});
