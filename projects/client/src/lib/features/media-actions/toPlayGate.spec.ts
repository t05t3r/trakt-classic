import { describe, expect, it } from 'vitest';
import { toPlayGate } from './toPlayGate.ts';

const REASON = 'Watch it first';

const OPEN = { isInert: false, isBlocked: false, blockedReason: undefined };
const UNKNOWN = { isInert: true, isBlocked: false, blockedReason: undefined };
const BLOCKED = { isInert: false, isBlocked: true, blockedReason: REASON };

describe('util: toPlayGate', () => {
  it.each(
    [
      { isSet: true, hasPlay: false, state: 'open', expected: OPEN },
      { isSet: true, hasPlay: undefined, state: 'open', expected: OPEN },
      { isSet: false, hasPlay: true, state: 'open', expected: OPEN },
      { isSet: false, hasPlay: false, state: 'blocked', expected: BLOCKED },
      { isSet: false, hasPlay: undefined, state: 'unknown', expected: UNKNOWN },
      { isSet: undefined, hasPlay: true, state: 'unknown', expected: UNKNOWN },
      { isSet: undefined, hasPlay: false, state: 'unknown', expected: UNKNOWN },
    ] as const,
  )(
    'should read $state when set is $isSet and a Play is $hasPlay',
    ({ isSet, hasPlay, expected }) => {
      expect(toPlayGate({ isSet, hasPlay, reason: REASON })).toEqual(expected);
    },
  );
});
