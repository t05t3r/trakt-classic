import type { Snippet } from 'svelte';
import type { ToolbarHost } from './ToolbarHost.ts';

export type SubnavToolbarProps = {
  host?: ToolbarHost;
  start: Snippet;
  stats: Snippet;
  // With the start, it fills the panel that the gear opens on phones.
  options?: Snippet;
  end?: Snippet;
};
