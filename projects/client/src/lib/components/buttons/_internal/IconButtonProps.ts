import type { Icon } from '@tabler/icons-svelte';
import type { SharedButtonProps } from './SharedButtonProps.ts';

export type IconButtonProps = SharedButtonProps & {
  // Drawn alone, so the label is the button's name.
  icon: Icon;
  // Shown while there is no reason to show: the label by default.
  tooltip?: string;
  // A glyph in the count colour keeps it on hover.
  glyphColor?: 'count' | 'help';
};
