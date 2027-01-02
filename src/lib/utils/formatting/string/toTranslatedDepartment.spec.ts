import { describe, expect, it } from 'vitest';
import { toTranslatedDepartment } from './toTranslatedDepartment.ts';

describe('util: toTranslatedDepartment', () => {
  it.each([
    ['acting', 'Acting'],
    ['directing', 'Directing'],
    ['writing', 'Writing'],
    ['production', 'Production'],
    ['created by', 'Created By'],
    ['creator', 'Created By'],
    ['art', 'Art'],
    ['crew', 'Crew'],
    ['costume & make-up', 'Costume & Make-Up'],
    ['sound', 'Sound'],
    ['camera', 'Camera'],
    ['lighting', 'Lighting'],
    ['visual effects', 'Visual Effects'],
    ['editing', 'Editing'],
  ])('should label %s as %s', (department, label) => {
    expect(toTranslatedDepartment(department)).toBe(label);
  });

  it.each(['self', 'narrator', 'unknown', 'stunts', ''])(
    'should give no label for "%s"',
    (department) => {
      expect(toTranslatedDepartment(department)).toBeUndefined();
    },
  );
});
