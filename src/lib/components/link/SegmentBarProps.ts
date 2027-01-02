import type { ResolvedPathname } from '$app/types';
import type { Snippet } from 'svelte';

export type SegmentBarProps = {
  // The accessible name of the bar's navigation.
  label: string;
  // The page shown, ahead of the links as plain text; a long one shortens too.
  current?: string;
  // `true` for a current part that is no page of its own; `page` by default.
  currentAs?: 'page' | 'true';
  // The first alone of them shortens where the bar has too little room; one with no address is plain text.
  links: ReadonlyArray<{ href?: ResolvedPathname; label: string }>;
  // After the links and outside their navigation, inside the frame.
  end?: Snippet;
};
