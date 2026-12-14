import type { Icon } from '@tabler/icons-svelte';
import type { HTMLButtonAttributes } from 'svelte/elements';

export type QuickIconProps =
  & {
    action: 'watch' | 'list' | 'favorite' | 'hide';
    icon: Icon;
    label: string;
    isSelected: boolean;
    isPending?: boolean;
    // Ignores clicks and dimmed, as while the state is not known; a pending icon spins instead.
    isInert?: boolean;
    // Ignores clicks and dimmed: the action is not allowed yet, and a caller's tooltip says why.
    isBlocked?: boolean;
  }
  & Omit<HTMLButtonAttributes, 'class' | 'aria-label' | 'type' | 'title'>;
