import { EMPTY_STATUS } from '$test/beds/status/EMPTY_STATUS.ts';
import { FAILED_STATUS } from '$test/beds/status/FAILED_STATUS.ts';
import { READY_STATUS } from '$test/beds/status/READY_STATUS.ts';
import { describe, expect, it } from 'vitest';
import { isBoxStatus } from './isBoxStatus.ts';
import { LOADING_STATUS } from './LOADING_STATUS.ts';

describe('util: isBoxStatus', () => {
  it.each(
    [
      { status: EMPTY_STATUS, isBox: true },
      { status: FAILED_STATUS, isBox: true },
      { status: LOADING_STATUS, isBox: false },
      { status: READY_STATUS, isBox: false },
    ] as const,
  )(
    'should read a status of $status.kind as $isBox',
    ({ status, isBox }) => {
      expect(isBoxStatus(status)).toBe(isBox);
    },
  );
});
