import type { PersonSummary } from '#lib/requests/models/PersonSummary.ts';
import { HUGH_GRANT } from '#mocks/data/search/HUGH_GRANT.ts';
import { describe, expect, it } from 'vitest';
import { toUpcomingBirthdays } from './toUpcomingBirthdays.ts';

const bornOn = (birthday: Date | null, name = 'Hugh Grant'): PersonSummary => ({
  ...HUGH_GRANT,
  name,
  birthday,
});

const namesOf = (people: ReadonlyArray<PersonSummary>) => people.map(({ name }) => name);

describe('util: toUpcomingBirthdays', () => {
  it('should keep a birthday today, whatever the hour, and leave a past day out', () => {
    const people = [
      bornOn(new Date(1980, 11, 21), 'yesterday'),
      bornOn(new Date(1970, 11, 22), 'today'),
      bornOn(new Date(1990, 11, 23), 'tomorrow'),
    ];

    expect(
      namesOf(
        toUpcomingBirthdays({
          people,
          today: new Date(2026, 11, 22, 23, 59),
          limit: 5,
        }),
      ),
    ).toEqual(['today', 'tomorrow']);
  });

  it('should list nobody once the month has turned on a cached answer', () => {
    const people = [bornOn(new Date(1980, 11, 1)), bornOn(new Date(1980, 11, 31))];

    expect(toUpcomingBirthdays({ people, today: new Date(2027, 0, 1), limit: 5 })).toEqual([]);
  });

  it('should leave out a person with no birthday', () => {
    const people = [bornOn(null, 'unknown'), bornOn(new Date(1980, 11, 31))];

    expect(
      namesOf(
        toUpcomingBirthdays({
          people,
          today: new Date(2026, 11, 22),
          limit: 5,
        }),
      ),
    ).toEqual(['Hugh Grant']);
  });

  it('should list them in day order, whatever the year, up to the limit', () => {
    const people = [
      bornOn(new Date(1950, 11, 30), '30'),
      bornOn(new Date(1999, 11, 24), '24'),
      bornOn(new Date(1960, 11, 28), '28'),
      bornOn(new Date(2001, 11, 23), '23'),
      bornOn(new Date(1970, 11, 27), '27'),
      bornOn(new Date(1980, 11, 25), '25'),
    ];

    const upTo = (limit: number) =>
      namesOf(
        toUpcomingBirthdays({
          people,
          today: new Date(2026, 11, 22),
          limit,
        }),
      );

    expect(upTo(5)).toEqual(['23', '24', '25', '27', '28']);
    expect(upTo(2)).toEqual(['23', '24']);
  });

  it('should keep a person who has died', () => {
    const person = {
      ...bornOn(new Date(1980, 11, 31)),
      deathDate: new Date(2020, 0, 1),
    };

    expect(
      toUpcomingBirthdays({
        people: [person],
        today: new Date(2026, 11, 22),
        limit: 5,
      }),
    ).toEqual([person]);
  });
});
