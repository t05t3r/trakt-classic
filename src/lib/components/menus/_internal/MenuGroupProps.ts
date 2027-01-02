import type { Snippet } from 'svelte';

export type MenuGroupProps = {
  // Shown over the rows, and the group's accessible name.
  heading: string;
  children: Snippet;
};
