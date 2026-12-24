import { describe, expect, it } from 'vitest';
import { toLifeChip } from './toLifeChip.ts';

const TODAY = new Date(2026, 11, 22, 0, 5);

describe('util: toLifeChip', () => {
  it.each([
    ['on the birthday itself', new Date(1962, 11, 22), 'Age 64'],
    ['the day before the birthday', new Date(1962, 11, 23), 'Age 63'],
  ])('should read the whole years %s', (_, birthday, chip) => {
    expect(toLifeChip({ birthday, deathDate: null, today: TODAY })).toBe(chip);
  });

  it.each([
    ['with', new Date(1922, 0, 17)],
    ['without', null],
  ])('should read the day of death %s a birthday', (_, birthday) => {
    const deathDate = new Date(2021, 11, 3);

    expect(toLifeChip({ birthday, deathDate, today: TODAY }))
      .toBe('Died 3 Dec 2021');
  });

  it.each([null, undefined])(
    'should read nothing when both dates are %s',
    (date) => {
      expect(toLifeChip({ birthday: date, deathDate: date, today: TODAY }))
        .toBeUndefined();
    },
  );
});
