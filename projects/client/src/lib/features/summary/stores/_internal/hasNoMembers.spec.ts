import { ShowSiloPeopleMappedMock } from '$mocks/data/summary/shows/silo/mapped/ShowSiloPeopleMappedMock.ts';
import { describe, expect, it } from 'vitest';
import { hasNoMembers } from './hasNoMembers.ts';

const { cast } = ShowSiloPeopleMappedMock;

describe('hasNoMembers', () => {
  it('should read groups that are all empty as having no members', () => {
    expect(hasNoMembers([
      { key: 'regulars', members: [] },
      { key: 'guest', members: [] },
    ])).toBe(true);
  });

  it('should read one group with members as having some', () => {
    expect(hasNoMembers([
      { key: 'regulars', members: [] },
      { key: 'guest', members: cast },
    ])).toBe(false);
  });
});
