import { DEPARTMENTS } from '#mocks/data/people/DEPARTMENTS.ts';
import { describe, expect, it } from 'vitest';
import { mergeDepartments, toDepartment } from './departments.ts';

const memberOf = (key: string, ...jobs: ReadonlyArray<string>) => ({
  key,
  jobs,
});

const namesOf = (crew: Parameters<typeof mergeDepartments>[0]) =>
  mergeDepartments(crew).map(({ name }) => name);

describe('toDepartment', () => {
  it.each(Object.entries(DEPARTMENTS))('should give %s its value and label', (name, department) => {
    expect(toDepartment(name)).toEqual(department);
  });

  it('should read creator as Created By', () => {
    expect(toDepartment('creator')).toEqual({
      value: 'created-by',
      label: 'Created By',
    });
  });

  it("should title-case the API's own text for any other", () => {
    expect(toDepartment('stunts & pre-visual work')).toEqual({
      value: 'stunts-pre-visual-work',
      label: 'Stunts & Pre-Visual Work',
    });
  });
});

describe('mergeDepartments', () => {
  it('should put the leading four first, then the others by their label', () => {
    const somebody = [memberOf('jane-doe', 'Job')];

    expect(
      namesOf({
        'visual effects': somebody,
        stunts: somebody,
        sound: somebody,
        production: somebody,
        lighting: somebody,
        writing: somebody,
        editing: somebody,
        crew: somebody,
        directing: somebody,
        'costume & make-up': somebody,
        camera: somebody,
        'created by': somebody,
        art: somebody,
      }),
    ).toEqual([
      'created by',
      'directing',
      'writing',
      'production',
      'art',
      'camera',
      'costume & make-up',
      'crew',
      'editing',
      'lighting',
      'sound',
      'stunts',
      'visual effects',
    ]);
  });

  it('should keep the order of the people in a Department', () => {
    const directing = [
      memberOf('scott-beck', 'Director'),
      memberOf('bryan-woods', 'Director'),
      memberOf('aric-avelino', 'Director'),
    ];

    expect(mergeDepartments({ directing })).toEqual([{ name: 'directing', members: directing }]);
  });

  it('should leave out a Department with nobody', () => {
    expect(
      namesOf({
        directing: [],
        'created by': [],
        sound: [memberOf('jane-doe', 'Foley Artist')],
      }),
    ).toEqual(['sound']);
  });

  it('should list creator alone as Created By', () => {
    const creator = [memberOf('graham-yost', 'Creator')];

    expect(mergeDepartments({ creator })).toEqual([{ name: 'created by', members: creator }]);
  });

  it('should list a person under both creator and created by once, with the jobs of both', () => {
    expect(
      mergeDepartments({
        creator: [memberOf('hugh-howey', 'Novel'), memberOf('graham-yost', 'Creator', 'Developer')],
        'created by': [memberOf('graham-yost', 'Creator')],
      }),
    ).toEqual([
      {
        name: 'created by',
        members: [memberOf('graham-yost', 'Creator', 'Developer'), memberOf('hugh-howey', 'Novel')],
      },
    ]);
  });

  it('should list a person a Department names twice once, at their first place, with the jobs of both', () => {
    expect(
      mergeDepartments({
        crew: [
          memberOf('tom-mccomas', 'Stunts'),
          memberOf('jane-doe', 'Thanks'),
          memberOf('tom-mccomas', 'Helicopter SWAT Sniper'),
        ],
      }),
    ).toEqual([
      {
        name: 'crew',
        members: [
          memberOf('tom-mccomas', 'Stunts', 'Helicopter SWAT Sniper'),
          memberOf('jane-doe', 'Thanks'),
        ],
      },
    ]);
  });

  it('should give nothing for no crew', () => {
    expect(mergeDepartments({})).toEqual([]);
  });
});
