<script lang="ts" generics="K extends string">
  import SortControls from '$lib/components/menus/SortControls.svelte';
  import { useOptionsPanel } from './_internal/optionsPanelContext.ts';
  import type { PanelSortControlsProps } from './PanelSortControlsProps.ts';

  const { value, choices, onSelect, facts, onReverse, align = 'end' }:
    PanelSortControlsProps<K> = $props();

  const panel = useOptionsPanel();

  $effect(() => panel.report(() => !facts.isDefault));
</script>

<SortControls
  {value}
  {choices}
  onSelect={(by) => panel.closeAfter(() => onSelect(by))}
  onRepick={panel.close}
  {facts}
  onReverse={() => panel.closeAfter(onReverse)}
  align={panel.isFolded() ? 'start' : align}
/>
