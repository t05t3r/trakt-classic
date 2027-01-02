<script lang="ts">
  import CountBox from '#lib/components/badges/CountBox.svelte';
  import MenuItemShell from './MenuItemShell.svelte';
  import MenuRow from './MenuRow.svelte';
  import type { MenuItemProps } from './_internal/MenuItemProps.ts';

  const { glyph, count, children: row, ...item }: MenuItemProps = $props();
</script>

{#snippet end()}
  {#if count !== undefined}
    <span class="trakt-menu-item-count"><CountBox {count} /></span>
  {/if}
{/snippet}

<MenuItemShell {...item}>
  {#snippet children(checked)}
    <MenuRow {checked} {glyph} {end}>{@render row()}</MenuRow>
  {/snippet}
</MenuItemShell>

<style lang="scss">
  .trakt-menu-item-count {
    display: flex;
    padding-inline-start: var(--ni-18);
  }
</style>
