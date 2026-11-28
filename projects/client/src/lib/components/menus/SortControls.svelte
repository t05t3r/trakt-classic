<script lang="ts" generics="K extends string">
  import IconToggle from '$lib/components/buttons/IconToggle.svelte';
  import * as m from '$lib/features/i18n/messages.ts';
  import IconArrowDown from '@tabler/icons-svelte/icons/arrow-down';
  import IconArrowUp from '@tabler/icons-svelte/icons/arrow-up';
  import ChoiceMenu from './ChoiceMenu.svelte';
  import type { SortControlsProps } from './_internal/SortControlsProps.ts';

  const {
    value,
    choices,
    onSelect,
    onRepick,
    pressed,
    onReverse,
    changed,
    toggles,
    size,
  }: SortControlsProps<K> = $props();
</script>

<div class="trakt-sort-controls">
  <ChoiceMenu
    label={m.label_sort_by()}
    triggerLabel={(sort) => m.button_label_sort_by({ sort })}
    {value}
    {choices}
    onChange={onSelect}
    {onRepick}
    font={size}
    {changed}
  />
  <div class="toolbar-toggles">
    <span class="toolbar-direction">
      <IconToggle
        label={m.button_label_sort_direction()}
        {pressed}
        onToggle={onReverse}
        {size}
      >
        {#if pressed}
          <IconArrowUp aria-hidden="true" />
        {:else}
          <IconArrowDown aria-hidden="true" />
        {/if}
      </IconToggle>
    </span>
    {@render toggles?.()}
  </div>
</div>

<style lang="scss">
  .trakt-sort-controls {
    display: flex;
    align-items: center;

    .toolbar-toggles {
      display: flex;
      align-items: center;
      gap: var(--icon-button-gap);
    }

    .toolbar-direction {
      display: inline-flex;
      margin-inline-start: var(--ni-4);
    }
  }
</style>
