<script lang="ts" generics="K extends string">
  import * as m from '$lib/features/i18n/messages.ts';
  import ChoiceMenu from './ChoiceMenu.svelte';
  import type { SortControlsProps } from './_internal/SortControlsProps.ts';
  import SortDirectionButton from './_internal/SortDirectionButton.svelte';

  const {
    value,
    choices,
    onSelect,
    onRepick,
    facts,
    onReverse,
    align,
  }: SortControlsProps<K> = $props();
</script>

<div class="trakt-sort-controls">
  <ChoiceMenu
    label={m.label_sort_by()}
    prefix={m.button_label_sort_by()}
    {value}
    {choices}
    onChange={onSelect}
    {onRepick}
    {align}
    changed={!facts.isDefault}
  />
  <SortDirectionButton
    direction={facts.direction}
    isReversed={facts.isReversed}
    isOneWay={facts.isOneWay}
    {onReverse}
  />
</div>

<style lang="scss">
  .trakt-sort-controls {
    --dropdown-button-end-radius: var(--border-radius-none);
    --dropdown-button-focus-layer: var(--layer-base);

    display: flex;
    align-items: center;
  }
</style>
