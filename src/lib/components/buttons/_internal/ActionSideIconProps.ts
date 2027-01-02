import type { Icon } from '@tabler/icons-svelte';
import type { SharedButtonProps } from './SharedButtonProps.ts';

export type ActionSideIconProps = SharedButtonProps & {
  // Drawn alone, so the label is the button's name.
  icon: Icon;
};
