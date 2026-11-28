<script lang="ts" generics="K extends string">
  import SortControls from '$lib/components/menus/SortControls.svelte';
  import { useOptionsPanel } from './optionsPanelContext.ts';
  import type { PanelSortControlsProps } from './PanelSortControlsProps.ts';

  const {
    value,
    choices,
    onSelect,
    pressed,
    onReverse,
    changed = false,
  }: PanelSortControlsProps<K> = $props();

  const panel = useOptionsPanel();

  $effect(() => panel.report(() => changed));
</script>

<SortControls
  {value}
  {choices}
  onSelect={(by) => panel.closeAfter(() => onSelect(by))}
  onRepick={panel.close}
  {pressed}
  onReverse={() => panel.closeAfter(onReverse)}
  {changed}
/>
