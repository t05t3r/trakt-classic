import type { TriggerSnippet } from '$lib/components/menus/TriggerSnippet.ts';
import type { TargetMediaType } from '$lib/requests/models/TargetMediaType.ts';

export type ListMenuProps = {
  // Read once, when the menu opens: a new Target needs a new menu.
  type: TargetMediaType;
  id: number;
  trigger: TriggerSnippet;
  // The menu sits on it and matches its width; left out, it starts at its trigger.
  anchor?: HTMLElement;
};
