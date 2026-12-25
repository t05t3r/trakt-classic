import type { UserDropped } from '$lib/features/auth/stores/useUser.ts';
import { DEVS } from '$mocks/data/media-actions/DEVS.ts';
import { SILO } from '$mocks/data/media-actions/SILO.ts';
import { DROPPED_AT } from '$mocks/data/users/DROPPED_AT.ts';
import { describe, expect, it } from 'vitest';
import { isShowDropped } from './isShowDropped.ts';

const DEVS_DROPPED: UserDropped = { shows: new Map([[DEVS.id, DROPPED_AT]]) };

describe('isShowDropped', () => {
  it.each([
    { showId: DEVS.id, pending: undefined, expected: true },
    { showId: SILO.id, pending: undefined, expected: false },
    { showId: SILO.id, pending: true, expected: true },
    { showId: DEVS.id, pending: false, expected: false },
  ])(
    'should read show $showId, its pending Drop $pending, as dropped: $expected',
    ({ showId, pending, expected }) => {
      const isPending = (id: number) => id === showId ? pending : !pending;

      expect(isShowDropped({ showId, dropped: DEVS_DROPPED, isPending }))
        .toBe(expected);
    },
  );
});
