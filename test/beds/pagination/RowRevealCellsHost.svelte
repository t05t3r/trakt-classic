<script lang="ts">
  import LoadMore from '#lib/components/pagination/LoadMore.svelte';
  import RowRevealCells from '#lib/components/pagination/RowRevealCells.svelte';
  import type { RowReveal } from '#lib/components/pagination/RowReveal.ts';
  import { rowRevealSteps } from '#lib/components/pagination/rowRevealSteps.ts';
  import { numberedPosters } from '#test/beds/pagination/numberedPosters.ts';
  import { numberedRowReveal } from '#test/beds/pagination/numberedRowReveal.ts';

  type RowRevealCellsHostProps = {
    count: number;
    rowCount: number;
  };

  let { count, rowCount = $bindable() }: RowRevealCellsHostProps = $props();
  let reveal = $state<RowReveal>();

  const grid = $derived(numberedRowReveal({ items: numberedPosters(count) }));
</script>

<RowRevealCells {...grid} bind:rowCount bind:reveal />

{#if reveal}
  <LoadMore
    variant="dark"
    {...rowRevealSteps({
      reveal,
      setRowCount: (count) => {
        rowCount = count;
      },
    })}
  />
{/if}
