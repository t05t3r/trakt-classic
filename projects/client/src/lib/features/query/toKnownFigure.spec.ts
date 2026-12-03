import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { toKnownFigure } from './toKnownFigure.ts';

const count = (data: ReadonlyArray<string>) => data.length;

describe('toKnownFigure', () => {
  it('should read nothing while the data loads', () => {
    expect(toKnownFigure(LOADING_STATUS, count)).toBeUndefined();
  });

  it("should read the data's figure once it is ready", () => {
    expect(toKnownFigure({ kind: 'ready', data: ['a', 'b'] }, count)).toBe(2);
  });

  it('should read the figure of no data once the data is empty', () => {
    expect(toKnownFigure({ kind: 'empty' }, count)).toBe(0);
  });

  it('should read null once the read failed', () => {
    expect(toKnownFigure(FAILED_STATUS, count)).toBeNull();
  });
});
