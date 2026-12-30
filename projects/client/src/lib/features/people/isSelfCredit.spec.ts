import { creditOf } from '$test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import { isSelfCredit } from './isSelfCredit.ts';

describe('isSelfCredit', () => {
  it.each([
    { characters: ['Self'], expected: true },
    { characters: ['Self - Guest'], expected: true },
    { characters: ['Self (archive footage)'], expected: true },
    { characters: ['Loki', 'Self'], expected: true },
    { characters: ['Selfridge'], expected: false },
    { characters: ['Her Other Self'], expected: false },
    { characters: ['Odysseus'], expected: false },
    { characters: [], expected: false },
  ])('should read $characters as $expected', ({ characters, expected }) => {
    expect(isSelfCredit(creditOf({ characters }))).toBe(expected);
  });

  it('should never read a crew credit as Self', () => {
    expect(isSelfCredit(creditOf({ jobs: ['Self'] }))).toBe(false);
  });
});
