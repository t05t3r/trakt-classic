import { describe, expect, it } from 'vitest';
import { toBlockedState } from './toBlockedState.ts';

describe('util: toBlockedState', () => {
  it('should end the name with the reason and show the reason below the control while blocked with one', () => {
    expect(toBlockedState({ label: 'Reply', blocked: 'Commenting is paused.' }))
      .toEqual({
        isBlocked: true,
        name: 'Reply, Commenting is paused.',
        hint: {
          content: 'Commenting is paused.',
          side: 'bottom',
          isPassThrough: true,
          keepOpenOnPress: true,
        },
      });
  });

  it.each([
    { blocked: true, isBlocked: true },
    { blocked: false, isBlocked: false },
    { blocked: undefined, isBlocked: false },
  ])(
    'should leave the name and the tooltip to the control without a reason, blocked $blocked',
    ({ blocked, isBlocked }) => {
      expect(toBlockedState({ label: 'Reply', blocked })).toEqual({
        isBlocked,
        name: undefined,
        hint: undefined,
      });
    },
  );
});
