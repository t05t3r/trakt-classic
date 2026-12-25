<script lang="ts">
  import MenuItemShell from './MenuItemShell.svelte';
  import MenuRow from './MenuRow.svelte';
  import type { MenuItemProps } from './_internal/MenuItemProps.ts';

  const { glyph, count, children: row, ...item }: MenuItemProps = $props();
</script>

<MenuItemShell {...item}>
  {#snippet children(checked)}
    <MenuRow {checked} {glyph} {count}>{@render row()}</MenuRow>
  {/snippet}
</MenuItemShell>
