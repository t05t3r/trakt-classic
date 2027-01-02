import { HUGH_GRANT } from '$mocks/data/search/HUGH_GRANT.ts';
import { describe, expect, it } from 'vitest';
import { toPersonChips } from './toPersonChips.ts';

const TODAY = new Date(2026, 11, 22);

describe('util: toPersonChips', () => {
  it.each(
    [
      {
        name: 'the date of a person who has died',
        fields: { deathDate: new Date(2020, 0, 1) },
        chips: ['Died 1 Jan 2020', 'Acting'],
      },
      {
        name: 'no age of a person with no birthday',
        fields: { birthday: null },
        chips: ['Acting'],
      },
      {
        name: 'no department of a person known as themselves',
        fields: { knownFor: 'self' },
        chips: ['Age 66'],
      },
      {
        name: 'no department of a person known for nothing',
        fields: { knownFor: null },
        chips: ['Age 66'],
      },
      {
        name: 'nothing of a person with neither',
        fields: { birthday: null, knownFor: null },
        chips: [],
      },
    ] as const,
  )('should show $name', ({ fields, chips }) => {
    expect(toPersonChips({ ...HUGH_GRANT, ...fields }, TODAY)).toEqual(chips);
  });
});
