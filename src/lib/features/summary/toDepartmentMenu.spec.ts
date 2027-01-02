import { assertDefined } from '#lib/utils/assert/assertDefined.ts';
import { SILO_PEOPLE_GROUPS } from '#mocks/data/summary/shows/silo/SILO_PEOPLE_GROUPS.ts';
import { describe, expect, it } from 'vitest';
import { toDepartmentMenu } from './toDepartmentMenu.ts';

const menuOf = (value: string) =>
  toDepartmentMenu({
    groups: SILO_PEOPLE_GROUPS,
    shown: assertDefined(
      SILO_PEOPLE_GROUPS.find((group) => group.value === value),
    ),
  });

describe('toDepartmentMenu', () => {
  it('should be named Department', () => {
    expect(menuOf('guest-stars').label).toBe('Department');
  });

  it.each([
    { value: 'guest-stars', prefix: 'Actors:' },
    { value: 'directing', prefix: 'Crew:' },
  ])('should lead $value with $prefix', ({ value, prefix }) => {
    expect(menuOf(value)).toMatchObject({ value, prefix });
  });

  it('should list each group with its total, the cast under Actors and the rest under Crew', () => {
    const { choices } = menuOf('series-regulars');

    expect(choices.slice(0, 4)).toEqual([
      {
        value: 'series-regulars',
        label: 'Series Regulars',
        group: 'Actors',
        count: 13,
      },
      {
        value: 'guest-stars',
        label: 'Guest Stars',
        group: 'Actors',
        count: 2,
      },
      { value: 'created-by', label: 'Created By', group: 'Crew', count: 2 },
      { value: 'directing', label: 'Directing', group: 'Crew', count: 2 },
    ]);
    expect(choices).toHaveLength(13);
  });

  it('should list a cast group with nobody at 0', () => {
    const empty = {
      kind: 'cast',
      value: 'cast',
      label: 'Cast',
      members: [],
    } as const;

    expect(toDepartmentMenu({ groups: [empty], shown: empty }).choices)
      .toEqual([{ value: 'cast', label: 'Cast', group: 'Actors', count: 0 }]);
  });
});
