import type { Snippet } from 'svelte';
import type { MenuItemShellProps } from './MenuItemShellProps.ts';

export type MenuItemProps =
  & DistributiveOmit<MenuItemShellProps, 'children'>
  & {
    // The row's glyph, drawn in its leading column.
    glyph?: Snippet;
    // Drawn at the row's end, and part of its accessible name.
    count?: number;
    children: Snippet;
  };
