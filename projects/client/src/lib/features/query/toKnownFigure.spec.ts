import { LOADING_STATUS } from '$lib/components/feedback/LOADING_STATUS.ts';
import type { NeverEmptyStatus } from '$lib/components/feedback/SectionStatus.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { toKnownFigure } from './toKnownFigure.ts';

type Stats = { plays: number };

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

  it.each<
    { status: NeverEmptyStatus<Stats>; figure: number | null | undefined }
  >([
    { status: LOADING_STATUS, figure: undefined },
    { status: { kind: 'ready', data: { plays: 12 } }, figure: 12 },
    { status: FAILED_STATUS, figure: null },
  ])(
    'should read $figure off data that is no list, from a $status.kind status that is never empty',
    ({ status, figure }) => {
      expect(toKnownFigure(status, ({ plays }) => plays)).toBe(figure);
    },
  );
});
