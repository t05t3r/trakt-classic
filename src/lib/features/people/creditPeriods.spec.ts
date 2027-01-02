import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { HERETIC_ACTIONS_TARGET } from '$mocks/data/media-actions/HERETIC_ACTIONS_TARGET.ts';
import { USER_HISTORY } from '$mocks/data/users/USER_HISTORY.ts';
import { creditOf } from '$test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import {
  toCreditPeriods,
  toPeriodColors,
  toPeriodEnd,
  toPeriodStart,
  toPeriodValue,
} from './creditPeriods.ts';

const creditsIn = (...years: ReadonlyArray<number | null>) =>
  years.map((year, index) => creditOf({ id: index + 1, year }));

const rowsOf = (...years: ReadonlyArray<number | null>) =>
  toCreditPeriods({ credits: creditsIn(...years) })
    .map(({ start, count }) => [start, count]);

describe('toPeriodStart', () => {
  it.each([
    { year: 2025, start: 2025 },
    { year: 2029, start: 2025 },
    { year: 2024, start: 2020 },
    { year: 1994, start: 1990 },
  ])('should start the period of $year on $start', ({ year, start }) => {
    expect(toPeriodStart(year)).toBe(start);
  });
});

describe('toPeriodValue', () => {
  it.each([
    { year: 2025, value: '2025' },
    { year: 2024, value: '2020' },
  ])('should name the period of $year "$value"', ({ year, value }) => {
    expect(toPeriodValue(year)).toBe(value);
  });
});

describe('toPeriodEnd', () => {
  it.each([
    { year: 2025, end: 2029 },
    { year: 2029, end: 2029 },
    { year: 2024, end: 2024 },
    { year: 1994, end: 1994 },
    { year: 1990, end: 1994 },
  ])('should end the period of $year on $end', ({ year, end }) => {
    expect(toPeriodEnd(year)).toBe(end);
  });
});

describe('toPeriodColors', () => {
  it.each([
    { year: 2025, hue: 'light-blue' },
    { year: 2020, hue: 'green' },
    { year: 2015, hue: 'yellow' },
    { year: 2010, hue: 'orange' },
    { year: 2005, hue: 'red' },
    { year: 2000, hue: 'pink' },
    { year: 1995, hue: 'purple' },
    { year: 1990, hue: 'blue' },
    { year: 2029, hue: 'light-blue' },
    { year: 1985, hue: 'light-blue' },
    { year: 1940, hue: 'green' },
    { year: 2030, hue: 'blue' },
    { year: 2065, hue: 'light-blue' },
  ])('should colour $year $hue', ({ year, hue }) => {
    expect(toPeriodColors(year)).toBe(
      `--period-color: var(--person-color-period-${hue}); --period-color-dim: var(--person-color-period-${hue}-dim)`,
    );
  });
});

describe('toCreditPeriods', () => {
  it('should count the credits of each five years, the newest first', () => {
    expect(rowsOf(2019, 2024, 2026, 2020, 2015, 2021)).toEqual([
      [2025, 1],
      [2020, 3],
      [2015, 2],
    ]);
  });

  it('should start on the newest period with a credit', () => {
    expect(rowsOf(2008, 2006)).toEqual([[2005, 2]]);
  });

  it('should stop at the first empty period', () => {
    expect(rowsOf(2025, 2020, 2010, 2005)).toEqual([[2025, 1], [2020, 1]]);
  });

  it('should show ten periods at most', () => {
    const starts = [
      2025,
      2020,
      2015,
      2010,
      2005,
      2000,
      1995,
      1990,
      1985,
      1980,
    ];

    expect(rowsOf(...starts, 1975, 1970)).toEqual(
      starts.map((start) => [start, 1]),
    );
  });

  it('should leave out the credits with no year', () => {
    expect(rowsOf(null, 2026)).toEqual([[2025, 1]]);
  });

  it('should give no period with no year on any credit, or with no credit', () => {
    expect(rowsOf(null, null)).toEqual([]);
    expect(rowsOf()).toEqual([]);
  });

  describe('the watched part', () => {
    const credits = [
      creditOf({ id: HERETIC_ACTIONS_TARGET.id, year: 2026 }),
      creditOf({
        type: 'show',
        id: DEVS.id,
        year: 2025,
        episode: { count: 8 },
      }),
      creditOf({ year: 2026 }),
      creditOf({ year: 2024 }),
    ];

    it('should count the watched movies and shows of each period', () => {
      expect(
        toCreditPeriods({ credits, history: USER_HISTORY })
          .map(({ watched }) => watched),
      ).toEqual([2, 0]);
    });

    it('should be unknown while the history is not known', () => {
      expect(toCreditPeriods({ credits }).map(({ watched }) => watched))
        .toEqual([undefined, undefined]);
    });
  });

  describe('the hint', () => {
    const LOW = creditOf({
      id: 1,
      year: 2026,
      votes: 10,
      characters: ['Kevin'],
    });
    const HIGH = creditOf({
      id: 2,
      year: 2025,
      votes: 20,
      characters: ['Odysseus', 'Beggar'],
    });
    const TOP = { id: 3, year: 2027, votes: 30 };

    const hintsOf = (
      credits: ReadonlyArray<ReturnType<typeof creditOf>>,
      knownFor: ReadonlyArray<string> | null | undefined = credits.map((
        { key },
      ) => key),
    ) => toCreditPeriods({ credits, knownFor }).map(({ hint }) => hint);

    it("should name the role of the period's most voted credit", () => {
      expect(hintsOf([LOW, HIGH])).toEqual(['Odysseus, Beggar']);
    });

    it('should name the jobs of a crew credit', () => {
      expect(hintsOf([creditOf({ jobs: ['Director', 'Producer'] })]))
        .toEqual(['Director, Producer']);
    });

    it('should skip a more voted credit that is not in known_for', () => {
      expect(hintsOf([LOW, HIGH], [LOW.key])).toEqual(['Kevin']);
    });

    it.each([
      { what: 'with no role', credit: creditOf({ ...TOP, jobs: ['Thanks'] }) },
      {
        what: 'as Self',
        credit: creditOf({ ...TOP, characters: ['Self (archive footage)'] }),
      },
    ])('should skip a more voted credit $what', ({ credit }) => {
      expect(hintsOf([LOW, credit, HIGH])).toEqual(['Odysseus, Beggar']);
      expect(hintsOf([credit])).toEqual([undefined]);
    });

    it('should be missing in the periods alone that have no such credit', () => {
      const older = creditOf({ id: 4, year: 2020, characters: ['Loki'] });

      expect(hintsOf([HIGH, older], [older.key])).toEqual([undefined, 'Loki']);
    });

    it.each([null, undefined])(
      'should be missing while known_for is %s',
      (knownFor) => {
        expect(
          toCreditPeriods({ credits: [HIGH], knownFor }).map(({ hint }) =>
            hint
          ),
        ).toEqual([undefined]);
      },
    );
  });
});
