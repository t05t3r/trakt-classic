import { creditOf } from '#test/beds/people/creditOf.ts';
import { describe, expect, it } from 'vitest';
import { toRoleText } from './toRoleText.ts';

describe('toRoleText', () => {
  it('should join every character', () => {
    expect(toRoleText(creditOf({ characters: ['Odysseus', 'Beggar'] })))
      .toBe('Odysseus, Beggar');
  });

  it('should join every job, those that are no role included', () => {
    expect(toRoleText(creditOf({ jobs: ['Producer', 'Thanks', 'Other'] })))
      .toBe('Producer, Thanks, Other');
  });

  it('should be empty for a credit with neither', () => {
    expect(toRoleText(creditOf({}))).toBe('');
  });
});
