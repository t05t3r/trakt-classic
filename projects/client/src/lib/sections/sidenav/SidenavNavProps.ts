import type { Pathname } from '$app/types';

export type SidenavNavItem = {
  label: string;
  href: Pathname;
  selected: boolean;
};

export type SidenavNavProps = {
  label: string;
  items: ReadonlyArray<SidenavNavItem>;
};
