import type { ResolvedPathname } from '$app/types';
import type { Snippet } from 'svelte';

export type InfoSection = {
  id: string;
  label: string;
  count?: number;
  // Where the sidebar entry leads, in place of the section's anchor, with an arrow while not current.
  href?: ResolvedPathname;
  // A second link, an icon at the entry's end named by its label.
  more?: { href: ResolvedPathname; label: string };
  content: Snippet;
};
