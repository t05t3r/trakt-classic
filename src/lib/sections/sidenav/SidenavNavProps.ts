import type { ResolvedPathname } from '$app/types';
import type { Snippet } from 'svelte';

export type SidenavNavItem = {
  label: string;
  // Muted text read after the label.
  detail?: string;
  href: ResolvedPathname;
  selected: boolean;
  // Whether the link replaces the history entry rather than adding one.
  replaceState?: boolean;
};

export type SidenavNavProps<T extends SidenavNavItem = SidenavNavItem> = {
  label: string;
  items: ReadonlyArray<T>;
  // One control per row, at its end; a mouse sees it on the row's hover or focus.
  action?: Snippet<[T]>;
};
