import type { StepLink } from '$lib/components/pagination/StepLink.ts';
import type { Snippet } from 'svelte';

export type SidenavFrameProps = {
  title: string;
  prev?: StepLink;
  next?: StepLink;
  loading?: boolean;
  eye?: Snippet;
  description?: Snippet;
  nav?: Snippet;
  children: Snippet;
  bar?: Snippet;
};
