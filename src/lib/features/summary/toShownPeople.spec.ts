import { NO_HEADSHOT } from '$mocks/data/people/NO_HEADSHOT.ts';
import { describe, expect, it } from 'vitest';
import type { TitlePerson } from './PeopleGroup.ts';
import { toShownPeople } from './toShownPeople.ts';

const person = (name: string, role: string): TitlePerson => ({
  key: name.toLowerCase().replaceAll(' ', '-'),
  name,
  headshot: NO_HEADSHOT,
  role,
});

const MEMBERS: ReadonlyArray<TitlePerson> = [
  person('Gary Oldman', 'Jackson Lamb'),
  person('Zoë Wax', ''),
  person('Jack Lowden', 'River Cartwright'),
  person('Penélope Hall', 'Lamb'),
  person('Amy Adams', ''),
];

const namesOf = (
  { by = 'billing', how = 'asc', term = '' }: Partial<
    Parameters<typeof toShownPeople>[0]['sort'] & { term: string }
  >,
) =>
  toShownPeople({ members: MEMBERS, sort: { by, how }, term })
    .map(({ name }) => name);

describe('util: toShownPeople', () => {
  it.each(
    [
      {
        by: 'billing',
        how: 'asc',
        names: [
          'Gary Oldman',
          'Zoë Wax',
          'Jack Lowden',
          'Penélope Hall',
          'Amy Adams',
        ],
      },
      {
        by: 'billing',
        how: 'desc',
        names: [
          'Amy Adams',
          'Penélope Hall',
          'Jack Lowden',
          'Zoë Wax',
          'Gary Oldman',
        ],
      },
      {
        by: 'name',
        how: 'asc',
        names: [
          'Amy Adams',
          'Gary Oldman',
          'Jack Lowden',
          'Penélope Hall',
          'Zoë Wax',
        ],
      },
      {
        by: 'name',
        how: 'desc',
        names: [
          'Zoë Wax',
          'Penélope Hall',
          'Jack Lowden',
          'Gary Oldman',
          'Amy Adams',
        ],
      },
      {
        by: 'role',
        how: 'asc',
        names: [
          'Gary Oldman',
          'Penélope Hall',
          'Jack Lowden',
          'Zoë Wax',
          'Amy Adams',
        ],
      },
      {
        by: 'role',
        how: 'desc',
        names: [
          'Jack Lowden',
          'Penélope Hall',
          'Gary Oldman',
          'Zoë Wax',
          'Amy Adams',
        ],
      },
    ] as const,
  )(
    'should order by $by $how, an empty role last and in billing order',
    ({ by, how, names }) => {
      expect(namesOf({ by, how })).toEqual(names);
    },
  );

  it.each([
    { term: 'lamb', names: ['Gary Oldman', 'Penélope Hall'] },
    { term: ' penelope ', names: ['Penélope Hall'] },
    { term: 'nobody', names: [] },
  ])(
    'should keep who matches "$term" by name or role',
    ({ term, names }) => {
      expect(namesOf({ term })).toEqual(names);
    },
  );

  it('should sort the matches', () => {
    expect(namesOf({ term: 'lamb', by: 'name', how: 'desc' }))
      .toEqual(['Penélope Hall', 'Gary Oldman']);
  });
});
