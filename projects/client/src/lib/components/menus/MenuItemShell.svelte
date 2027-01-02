<script lang="ts">
  import { NOOP_FN } from '$lib/utils/NOOP_FN.ts';
  import { DropdownMenu } from 'bits-ui';
  import type { MenuItemShellProps } from './_internal/MenuItemShellProps.ts';

  const {
    onSelect,
    closeOnSelect = true,
    checked,
    radio,
    children: content,
  }: MenuItemShellProps = $props();
</script>

{#if radio !== undefined}
  <DropdownMenu.RadioItem class="trakt-menu-item" value={radio} {closeOnSelect}>
    {#snippet children({ checked: isChecked })}
      {@render content(isChecked)}
    {/snippet}
  </DropdownMenu.RadioItem>
{:else if checked === undefined}
  <DropdownMenu.Item class="trakt-menu-item" {onSelect} {closeOnSelect}>
    {@render content(undefined)}
  </DropdownMenu.Item>
{:else}
  <!-- The caller owns the state: a select reports it and never flips it here. -->
  <DropdownMenu.CheckboxItem
    class="trakt-menu-item"
    bind:checked={() => checked === true, NOOP_FN}
    {onSelect}
    {closeOnSelect}
  >
    {@render content(checked)}
  </DropdownMenu.CheckboxItem>
{/if}

<style lang="scss">
  @use '$style/scss/mixins/index' as *;

  :global(.trakt-menu-item) {
    cursor: pointer;
  }

  // The class alone would only tie with the global ring.
  :global(.trakt-menu-item:focus-visible) {
    @include no-focus-ring;
  }

  // The content reads the fill, so it can inset it.
  :global(.trakt-menu-item[data-highlighted]) {
    --menu-row-fill: var(--color-menu-fill-raised);
  }
</style>
