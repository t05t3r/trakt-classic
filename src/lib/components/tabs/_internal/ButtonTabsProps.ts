import type { Snippet } from 'svelte';

type ButtonTab<K extends string> = {
  value: K;
  label: string;
};

export type ButtonTabsProps<K extends string> = {
  label: string;
  tabs: ReadonlyArray<ButtonTab<K>>;
  value: K | Nil;
  onValueChange: (value: K) => void;
  children: Snippet;
};
