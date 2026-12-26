import type { Pathname } from '$app/types';
import type { Snippet } from 'svelte';

export type SegmentBarProps = {
  // The accessible name of the bar's navigation.
  label: string;
  // The page shown, ahead of the links as plain text; a long one shortens too.
  current?: string;
  // The first alone of them shortens where the bar has too little room.
  links: ReadonlyArray<{ href: Pathname; label: string }>;
  // After the links and outside their navigation, inside the frame.
  end?: Snippet;
};
