import type { Snippet } from 'svelte';
import type { ChoiceMenuProps } from './ChoiceMenuProps.ts';

export type SortControlsProps<K extends string> = {
  value: K;
  choices: ChoiceMenuProps<K>['choices'];
  onSelect: (by: K) => void;
  // Picking the current sort again reports here, not through `onSelect`.
  onRepick?: () => void;
  // Turns the direction's arrow up.
  pressed: boolean;
  onReverse: () => void;
  // The sort or its direction is off the page's default.
  changed?: boolean;
  // Grouped with the direction, after it.
  toggles?: Snippet;
  // Sets the controls in a heading's line rather than a toolbar's.
  size?: 'heading';
};
