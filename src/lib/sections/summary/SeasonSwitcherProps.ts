import type { ResolvedPathname } from '$app/types';

export type SwitcherEntry = {
  label: string;
  href: ResolvedPathname;
  isCurrent: boolean;
};

export type SeasonSwitcherProps = {
  label: string;
  entries: ReadonlyArray<SwitcherEntry>;
};
