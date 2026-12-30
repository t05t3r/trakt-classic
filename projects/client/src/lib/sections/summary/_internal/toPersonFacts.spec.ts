import type { Person } from '$lib/requests/models/Person.ts';
import type { StatsValue } from '$lib/sections/summary/StatsRow.ts';
import { MattDamonMappedMock } from '$mocks/data/people/mapped/MattDamonMappedMock.ts';
import { setTimeZone } from '$test/beds/date/setTimeZone.ts';
import { describe, expect, it } from 'vitest';
import { toPersonFacts } from './toPersonFacts.ts';

const NO_FACTS: Person = {
  ...MattDamonMappedMock,
  birthday: null,
  deathDate: null,
  height: null,
  gender: null,
  birthplace: null,
  department: null,
};

const factsOf = (person: Person, today = new Date(2026, 11, 29)) =>
  toPersonFacts({ person, today });

const toText = (value: StatsValue) =>
  'text' in value ? [value.text, value.alt].filter(Boolean).join(' ') : '';

const readFacts = (person: Person, today?: Date) =>
  factsOf(person, today).map(({ label, values }) => [
    label,
    values.map(toText).join(', '),
  ]);

const factOf = (changes: Partial<Person>) =>
  readFacts({ ...NO_FACTS, ...changes });

describe('toPersonFacts', () => {
  it('should list every fact of a living person, in order', () => {
    expect(readFacts(MattDamonMappedMock)).toEqual([
      ['Age', '56'],
      ['Birthday', '8 October 1970'],
      ['Height', `5' 10" (178 cm)`],
      ['Gender', 'Male'],
      ['Birthplace', 'Boston, Massachusetts, USA'],
      ['Known For', 'Acting'],
    ]);
  });

  it('should drop the age for the date of death and the age at it', () => {
    const dates = {
      birthday: new Date(1979, 3, 4),
      deathDate: new Date(2008, 0, 22),
    };

    expect(factOf(dates)).toEqual([
      ['Birthday', '4 April 1979'],
      ['Died', '22 January 2008 (aged 28)'],
    ]);
  });

  it('should give the date of death alone with no birthday', () => {
    expect(factOf({ deathDate: new Date(2008, 0, 22) }))
      .toEqual([['Died', '22 January 2008']]);
  });

  it('should set the additions apart from the values', () => {
    const alts = factsOf({
      ...MattDamonMappedMock,
      deathDate: new Date(2026, 9, 8),
    }).flatMap(({ values }) => values.flatMap(({ alt }) => alt ?? []));

    expect(alts).toEqual(['(aged 56)', '(178 cm)']);
  });

  it.each([
    ['the day before the birthday', new Date(2026, 9, 7, 23, 59), '55'],
    ['on the birthday', new Date(2026, 9, 8), '56'],
  ])('should read the age %s', (_, today, age) => {
    expect(readFacts(MattDamonMappedMock, today)).toContainEqual(['Age', age]);
  });

  it.each(['Pacific/Kiritimati', 'Pacific/Pago_Pago'])(
    'should keep the days and the age in %s',
    (zone) => {
      setTimeZone(zone);

      expect(
        readFacts({
          ...NO_FACTS,
          birthday: new Date(1979, 3, 4),
          deathDate: new Date(2008, 3, 4),
        }),
      ).toEqual([
        ['Birthday', '4 April 1979'],
        ['Died', '4 April 2008 (aged 29)'],
      ]);
    },
  );

  it.each([
    [182, `6' 0" (182 cm)`],
    [177.8000030517578, `5' 10" (178 cm)`],
    [152.4, `5' 0" (152 cm)`],
  ])('should round a height of %s cm to the nearest inch', (height, text) => {
    expect(factOf({ height })).toEqual([['Height', text]]);
  });

  it.each([
    ['male', 'Male'],
    ['female', 'Female'],
    ['non_binary', 'Non-binary'],
  ])('should name the gender %s', (gender, text) => {
    expect(factOf({ gender })).toEqual([['Gender', text]]);
  });

  it.each(['unknown', 'other', '', 'constructor'])(
    "should give no fact for the gender '%s'",
    (gender) => {
      expect(factOf({ gender })).toEqual([]);
    },
  );

  it('should title-case a Department that has no label of its own', () => {
    expect(factOf({ department: 'stunt work' }))
      .toEqual([['Known For', 'Stunt Work']]);
  });

  it.each([
    ['an unknown Department', { department: 'unknown' }],
    ['a height of 0', { height: 0 }],
    ['an empty birthplace', { birthplace: '' }],
    ['nothing at all', {}],
  ])('should give no fact for %s', (_, changes) => {
    expect(factOf(changes)).toEqual([]);
  });
});
