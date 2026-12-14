import type { StepLink } from '$lib/components/pagination/StepLink.ts';
import type { WatchedFilterMenuProps } from '$lib/features/filters/WatchedFilterMenuProps.ts';
import type { Snippet } from 'svelte';

export type SidenavFrameProps = {
  title: string;
  prev?: StepLink;
  next?: StepLink;
  loading?: boolean;
  eye?: Pick<WatchedFilterMenuProps, 'value' | 'onValueChange'>;
  // Drawn before the eye, on its line at the title's end.
  controls?: Snippet;
  description?: Snippet;
  nav?: Snippet;
  children: Snippet;
  bar?: Snippet;
};
