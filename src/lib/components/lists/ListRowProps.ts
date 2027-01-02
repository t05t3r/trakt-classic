import type { ResolvedPathname } from '$app/types';
import type { Snippet } from 'svelte';

export type ListRowProps = {
  name: string;
  // Links the name and the poster fan; without it both render plain.
  href?: ResolvedPathname;
  // At the title row's end.
  tags?: Snippet;
  // The owner's line, under the title row.
  owner: Snippet;
  // Markdown.
  description: string;
  posters: Snippet;
  // Over the front poster's top edge, outside the fan's link.
  rank?: number;
  // The stats row, at the foot of the row.
  stats: Snippet;
  // At the stats row's end.
  actions?: Snippet;
};
