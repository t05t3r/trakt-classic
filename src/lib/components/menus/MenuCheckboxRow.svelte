<script lang="ts">
  import PendingSpinner from '#lib/components/feedback/PendingSpinner.svelte';
  import IconCheck from '@tabler/icons-svelte/icons/check';
  import MenuRow from './MenuRow.svelte';
  import type { MenuCheckboxRowProps } from './_internal/MenuCheckboxRowProps.ts';

  const {
    checked,
    onToggle,
    glyph,
    children,
    role = 'checkbox',
  }: MenuCheckboxRowProps = $props();

  const isChecked = $derived(checked === true);

  const roleProps = $derived(
    role === 'button'
      ? { 'aria-pressed': isChecked }
      : { role, 'aria-checked': isChecked },
  );
</script>

{#snippet mark()}
  <span class="menu-checkbox-row-mark" aria-hidden="true">
    {#if isChecked}
      <IconCheck />
    {:else if checked === 'unknown'}
      <PendingSpinner />
    {/if}
  </span>
{/snippet}

<button
  type="button"
  {...roleProps}
  class="trakt-menu-checkbox-row"
  aria-disabled={checked === 'unknown' ? 'true' : undefined}
  onclick={onToggle}
>
  <MenuRow
    checked={isChecked}
    {glyph}
    end={role === 'checkbox' ? mark : undefined}
  >
    {@render children()}
  </MenuRow>
</button>

<style lang="scss">
  @use '#style/scss/mixins/index.scss' as *;

  .trakt-menu-checkbox-row {
    @include button-reset;

    display: block;
    width: 100%;
    color: var(--color-text-tertiary);
    text-align: start;

    @include for-highlighted {
      --menu-row-fill: var(--color-menu-fill-raised);
    }

    // As wide with no glyph in it, so the label's room never changes.
    .menu-checkbox-row-mark {
      // Tabler's default stroke, the check's own.
      --pending-spinner-stroke: 2;

      display: flex;
      flex: none;
      width: var(--icon-size-menu-check);
      padding-inline-start: var(--ni-3);

      :global(svg) {
        width: var(--icon-size-menu-check);
        height: var(--icon-size-menu-check);
      }
    }
  }
</style>
