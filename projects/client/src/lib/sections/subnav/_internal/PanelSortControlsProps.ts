import type SortControls from '$lib/components/menus/SortControls.svelte';
import type { ComponentProps } from 'svelte';

export type PanelSortControlsProps<K extends string> = Omit<
  ComponentProps<typeof SortControls<K>>,
  'onRepick' | 'toggles' | 'size'
>;
