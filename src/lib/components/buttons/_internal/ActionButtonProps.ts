import type { Icon } from '@tabler/icons-svelte';
import type { Snippet } from 'svelte';

export type ActionButtonProps = {
  color: 'watch' | 'list' | 'favorite';
  icon: Icon;
  label: string;
  underInfo?: string;
  // Drawn as a bar along the bottom edge; the label says it, so a screen reader hears it once.
  percent?: number;
  // `undefined` while the state loads: shown unselected, dimmed unless updating, and clicks are ignored.
  selected?: boolean;
  isUpdating?: boolean;
  // As an `undefined` `selected`, but keeps showing `selected`: a value the button needs is not known yet.
  isUnknown?: boolean;
  // Ignores clicks but keeps its look, as while the last known state it shows may be out of date.
  isInert?: boolean;
  // Ignores clicks and dimmed, with the reason in a tooltip below it and at the end of its name.
  blockedReason?: string;
  onclick: () => void;
  // `ActionSideIcon`s, laid out side by side.
  side?: Snippet;
  // Bindable: the whole button, for a caller that seats a panel on it.
  root?: HTMLElement;
};
