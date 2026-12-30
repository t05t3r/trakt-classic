import type SortControls from '$lib/components/menus/SortControls.svelte';
import type { ComponentProps } from 'svelte';

// `align` is the row's, `end` by default; in the gear's panel the menu starts at its trigger.
export type PanelSortControlsProps<K extends string> = Omit<
  ComponentProps<typeof SortControls<K>>,
  'onRepick'
>;
