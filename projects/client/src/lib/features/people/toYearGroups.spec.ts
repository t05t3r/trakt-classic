import { creditOf } from '$test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import { toYearGroups } from './toYearGroups.ts';

const TBA = creditOf({ id: 1, year: null });
const FIRST_OF_2024 = creditOf({ id: 2, year: 2024 });
const SECOND_OF_2024 = creditOf({ id: 3, year: 2024 });
const OF_1994 = creditOf({ id: 4, year: 1994 });

describe('toYearGroups', () => {
  it('should group sorted credits by year, those with none apart, in the order given', () => {
    expect(toYearGroups([TBA, FIRST_OF_2024, SECOND_OF_2024, OF_1994]))
      .toEqual([
        { year: undefined, credits: [TBA], end: 1 },
        { year: 2024, credits: [FIRST_OF_2024, SECOND_OF_2024], end: 3 },
        { year: 1994, credits: [OF_1994], end: 4 },
      ]);
  });

  it('should keep the oldest first and no year last once reversed', () => {
    expect(
      toYearGroups([OF_1994, SECOND_OF_2024, FIRST_OF_2024, TBA])
        .map(({ year }) => year),
    ).toEqual([1994, 2024, undefined]);
  });

  it('should give no group for no credits', () => {
    expect(toYearGroups([])).toEqual([]);
  });
});
