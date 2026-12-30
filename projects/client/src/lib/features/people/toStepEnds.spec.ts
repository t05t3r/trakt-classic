import { describe, expect, it } from 'vitest';
import { toStepEnds } from './toStepEnds.ts';

const flat = (count: number) =>
  Array.from({ length: count }, (_, index) => index + 1);

describe('toStepEnds', () => {
  it.each([
    {
      when: 'a group that takes the list past 50 rows',
      groups: [20, 45, 54, 84, 110],
      ends: [54, 110],
    },
    { when: 'a group that lands on 50', groups: [20, 50, 99], ends: [50, 99] },
    { when: 'a group of more than 50', groups: [120, 123], ends: [120, 123] },
    { when: 'fewer than 50 rows', groups: [20, 49], ends: [49] },
    { when: 'no rows', groups: [], ends: [] },
  ])('should end the steps of $when at $ends', ({ groups, ends }) => {
    expect(toStepEnds(groups)).toEqual(ends);
  });

  it.each([
    { count: 49, ends: [49] },
    { count: 50, ends: [50] },
    { count: 192, ends: [50, 100, 150, 192] },
  ])('should step a flat list of $count by 50', ({ count, ends }) => {
    expect(toStepEnds(flat(count))).toEqual(ends);
  });
});
