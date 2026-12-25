import type { Icon } from '@tabler/icons-svelte';
import type { SharedButtonProps } from './SharedButtonProps.ts';

export type IconButtonProps = SharedButtonProps & {
  // Drawn alone, so the label is the button's name and, without a reason, its tooltip.
  icon: Icon;
};
