import type { Hint } from '$lib/components/tooltip/Hint.ts';
import * as m from '$lib/features/i18n/messages.ts';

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
}>;

export function toBlockedState(
  { label, blocked = false }: BlockedStateParams,
): BlockedState {
  if (typeof blocked === 'boolean') {
    return { isBlocked: blocked, name: undefined, hint: undefined };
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
  };
}
