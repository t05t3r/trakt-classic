import { describe, expect, it } from 'vitest';
import { toNextTargetId } from './toNextTargetId.ts';

const PERSONAL = ['personal-1', 'personal-2', 'personal-all'];
const OFFICIAL = ['official-1', 'official-all'];
const ROWS = [...PERSONAL, ...OFFICIAL, 'recent-silo'];

const nextOf = (
  key: string,
  highlighted: string | undefined,
  columns: ReadonlyArray<ReadonlyArray<string>> = [PERSONAL, OFFICIAL],
) => toNextTargetId({ key, highlighted, rows: ROWS, columns });

describe('util: toNextTargetId', () => {
  it.each(
    [
      ['ArrowDown', 'personal-1', 'personal-2'],
      ['ArrowDown', 'personal-all', 'official-1'],
      ['ArrowDown', 'recent-silo', 'personal-1'],
      ['ArrowUp', 'official-1', 'personal-all'],
      ['ArrowUp', 'personal-1', 'recent-silo'],
    ] as const,
  )(
    'should move %s from %s to %s, across the sections',
    (key, highlighted, expected) => {
      expect(nextOf(key, highlighted)).toBe(expected);
    },
  );

  it.each([
    { name: 'none', highlighted: undefined },
    { name: 'one whose row has left', highlighted: 'recent-devs' },
  ])(
    'should enter at the first row on ArrowDown and the last on ArrowUp from $name',
    ({ highlighted }) => {
      expect(nextOf('ArrowDown', highlighted)).toBe('personal-1');
      expect(nextOf('ArrowUp', highlighted)).toBe('recent-silo');
    },
  );

  it.each(
    [
      ['ArrowRight', 'personal-1', 'official-1'],
      ['ArrowLeft', 'official-1', 'personal-1'],
      ['ArrowLeft', 'personal-1', 'official-1'],
      ['ArrowRight', 'official-1', 'personal-1'],
      ['ArrowLeft', 'official-all', 'personal-2'],
      ['ArrowRight', 'personal-all', 'official-all'],
    ] as const,
  )(
    'should move %s from %s to %s, the same place or the last of the other column',
    (key, highlighted, expected) => {
      expect(nextOf(key, highlighted)).toBe(expected);
    },
  );

  it.each(['ArrowLeft', 'ArrowRight'])(
    'should leave %s to the field with no row of a column highlighted',
    (key) => {
      expect(nextOf(key, undefined)).toBeUndefined();
      expect(nextOf(key, 'recent-silo')).toBeUndefined();
    },
  );

  it.each([
    { name: 'no column', columns: [] },
    { name: 'one column', columns: [PERSONAL] },
  ])(
    'should leave ArrowLeft and ArrowRight to the field with $name',
    ({ columns }) => {
      expect(nextOf('ArrowLeft', 'personal-1', columns)).toBeUndefined();
      expect(nextOf('ArrowRight', 'personal-1', columns)).toBeUndefined();
    },
  );

  it('should leave ArrowRight to the field with no row in the other column', () => {
    expect(nextOf('ArrowRight', 'personal-1', [PERSONAL, []])).toBeUndefined();
  });

  it.each(['Home', 'End', 'Enter', 'a'])(
    'should leave %s to the field',
    (key) => {
      expect(nextOf(key, 'personal-2')).toBeUndefined();
    },
  );

  it('should have nowhere to move with no rows', () => {
    expect(toNextTargetId({
      key: 'ArrowDown',
      highlighted: undefined,
      rows: [],
      columns: [],
    })).toBeUndefined();
  });
});
