<script lang="ts">
  import type { ComponentProps } from 'svelte';
  import ListDetailGrid from './_internal/ListDetailGrid.svelte';

  const { list, summary }: ComponentProps<typeof ListDetailGrid> = $props();
</script>

<!-- The grid reads the List's own sort once, so another List needs a new grid. -->
{#key summary.id}
  <ListDetailGrid {list} {summary} />
{/key}
