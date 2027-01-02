import type { StepLink } from '#lib/components/pagination/StepLink.ts';
import type { WatchedFilterMenuProps } from '#lib/features/filters/WatchedFilterMenuProps.ts';
import type { Snippet } from 'svelte';

export type SidenavFrameProps = {
  title: string;
  // A menu that stands as the heading line, between the carets, with the title above it.
  titleMenu?: Snippet;
  prev?: StepLink;
  next?: StepLink;
  loading?: boolean;
  eye?: Pick<WatchedFilterMenuProps, 'states' | 'onChange'>;
  // Drawn before the eye, on its line at the title's end.
  controls?: Snippet;
  // The section's name or line, the sidenav's h2.
  description: Snippet;
  nav?: Snippet;
  children: Snippet;
  bar?: Snippet;
};
