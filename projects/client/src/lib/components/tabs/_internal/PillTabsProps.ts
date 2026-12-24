import type { Snippet } from 'svelte';

type PillTab<K extends string> = {
  value: K;
  label: string;
  // Formatted by the caller: a number, or a label such as "30 Days".
  count?: string;
};

export type PillTabsProps<K extends string> = {
  label: string;
  tabs: ReadonlyArray<PillTab<K>>;
  value: K | Nil;
  onValueChange: (value: K) => void;
  // Takes the shown tab's value and the id of its tab, which can describe what the pane holds.
  children: Snippet<[K, string]>;
};
