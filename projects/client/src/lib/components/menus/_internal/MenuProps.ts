import type { TriggerSnippet } from '$lib/components/menus/TriggerSnippet.ts';
import type { Snippet } from 'svelte';

export type MenuProps = {
  label: string;
  trigger: TriggerSnippet;
  children: Snippet;
  align?: 'start' | 'end';
  // Aligned to the end, the menu stops short of its trigger's end by that trigger's padding.
  isEndInset?: boolean;
  // Keeps a closed menu shut while its trigger stays focusable and announced.
  isInert?: boolean;
  // Caps the menu at a fixed height, below the available one, and scrolls.
  isLimited?: boolean;
  // As wide as its trigger, for one that fills its place.
  isTriggerWide?: boolean;
  // Takes the focus as the menu closes, the trigger while it gives none.
  focusOnClose?: () => HTMLElement | Nil;
};
