import { stubRowLayout } from '#test/beds/layout/stubRowLayout.ts';
import { placeElement } from './placeElement.ts';

type MenuTriggerPlace = { left?: number; width?: number };

// In a 375 view with panels 210 wide; by default the trigger is an icon one at the row's end.
export function placeMenuTrigger(
  trigger: HTMLElement,
  { left = 325, width = 45 }: MenuTriggerPlace = {},
) {
  stubRowLayout({ itemWidth: 210, viewWidth: 375 });
  placeElement(trigger, { left, width });
}
