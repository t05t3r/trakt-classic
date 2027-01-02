import { INERT_TRIGGER_PROPS } from '#lib/components/menus/INERT_TRIGGER_PROPS.ts';
import { describe, expect, it } from 'vitest';
import { toBlockedState } from './toBlockedState.ts';

describe('util: toBlockedState', () => {
  it('should end the name with the reason, show the reason below the control and make it inert while blocked with one', () => {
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
        props: INERT_TRIGGER_PROPS,
      });
  });

  it.each([
    { blocked: true, isBlocked: true, props: INERT_TRIGGER_PROPS },
    { blocked: false, isBlocked: false, props: {} },
    { blocked: undefined, isBlocked: false, props: {} },
  ])(
    'should leave the name and the tooltip to the control without a reason, and make it inert only while blocked, blocked $blocked',
    ({ blocked, isBlocked, props }) => {
      expect(toBlockedState({ label: 'Reply', blocked })).toEqual({
        isBlocked,
        name: undefined,
        hint: undefined,
        props,
      });
    },
  );
});
