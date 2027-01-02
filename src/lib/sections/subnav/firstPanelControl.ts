import { firstTabbable } from '$lib/utils/focus/firstTabbable.ts';
import { isUndisplayed } from '$lib/utils/focus/isUndisplayed.ts';

// Only a folded row displays the gear; elsewhere its panel's controls are in the row.
export function firstPanelControl(within: ParentNode): HTMLElement | undefined {
  const gear = within.querySelector<HTMLElement>('.trakt-options-gear');
  if (gear && !isUndisplayed(gear)) return gear;

  const panel = within.querySelector('.toolbar-panel');
  return panel ? firstTabbable(panel) : undefined;
}
