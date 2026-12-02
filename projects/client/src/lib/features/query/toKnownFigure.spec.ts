import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
import { describe, expect, it } from 'vitest';
import { toKnownFigure } from './toKnownFigure.ts';

const count = (data: ReadonlyArray<string>) => data.length;

describe('toKnownFigure', () => {
  it('should read nothing while the data loads', () => {
    expect(toKnownFigure({ kind: 'loading' }, count)).toBeUndefined();
  });

  it("should read the data's figure once it is ready", () => {
    expect(toKnownFigure({ kind: 'ready', data: ['a', 'b'] }, count)).toBe(2);
  });

  it('should read the figure of no data once the data is empty', () => {
    expect(toKnownFigure({ kind: 'empty' }, count)).toBe(0);
  });

  it('should read null once the read failed', () => {
    expect(toKnownFigure({ kind: 'error', retry: NOOP_FN }, count)).toBeNull();
  });
});
