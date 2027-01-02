import { INERT_TRIGGER_PROPS } from '#lib/components/menus/INERT_TRIGGER_PROPS.ts';
import type { Hint } from '#lib/components/tooltip/Hint.ts';
import * as m from '#lib/features/i18n/messages.ts';

type BlockedStateParams = {
  label: string;
  // The reason, or `true` while the control is inert or needs none.
  blocked?: boolean | string;
};

type BlockedState = Readonly<{
  isBlocked: boolean;
  // Both `undefined` without a reason: the control keeps its own.
  name: string | undefined;
  hint: Hint | undefined;
  // Spread last on the control, so no handler of its own takes input while it is blocked.
  props: Partial<typeof INERT_TRIGGER_PROPS>;
}>;

export function toBlockedState(
  { label, blocked = false }: BlockedStateParams,
): BlockedState {
  if (typeof blocked === 'boolean') {
    return {
      isBlocked: blocked,
      name: undefined,
      hint: undefined,
      props: blocked ? INERT_TRIGGER_PROPS : {},
    };
  }

  return {
    isBlocked: true,
    name: m.button_label_blocked_action({ action: label, reason: blocked }),
    hint: {
      content: blocked,
      side: 'bottom',
      isPassThrough: true,
      keepOpenOnPress: true,
    },
    props: INERT_TRIGGER_PROPS,
  };
}
